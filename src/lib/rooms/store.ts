import { randomBytes, randomInt, randomUUID } from 'node:crypto';
import type { GameType, RoomState, TurnTimerOption } from '@/lib/games/capsa-banting/types';
import { broadcastRoomUpdate, getSupabaseServerClient } from '@/lib/supabase/server';

// Unambiguous uppercase alphanumeric characters (excludes 0/O/1/I)
const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const ROOM_TTL_MS = 15 * 60 * 1000;

// ponytail: in-memory Map fallback for local dev/tests when Supabase env vars are unset;
// production on Vercel always persists to Supabase Postgres `public.rooms`.
const globalRoomStore = globalThis as typeof globalThis & { __pokerRooms?: Map<string, RoomState> };

function getMemoryStore(): Map<string, RoomState> {
  if (!globalRoomStore.__pokerRooms) {
    globalRoomStore.__pokerRooms = new Map<string, RoomState>();
  }
  return globalRoomStore.__pokerRooms;
}

export function normalizeRoomCode(raw: string): string {
  return raw.trim().toUpperCase();
}

export function isValidRoomCode(code: string): boolean {
  return /^[A-Z0-9]{6}$/.test(code);
}

export function generateRoomCode(): string {
  let code = '';
  for (let i = 0; i < 6; i += 1) {
    code += CODE_ALPHABET[randomInt(CODE_ALPHABET.length)]!;
  }
  return code;
}

export function createPlayerIdentity(): { id: string; token: string } {
  return {
    id: randomUUID(),
    token: randomBytes(24).toString('base64url'),
  };
}

export function validateNickname(raw: unknown): { ok: true; nickname: string } | { ok: false; error: string } {
  if (typeof raw !== 'string') {
    return { ok: false, error: 'Masukkan nama panggilan terlebih dahulu.' };
  }
  const nickname = raw.trim().replace(/\s+/g, ' ');
  if (nickname.length < 2) {
    return { ok: false, error: 'Nama panggilan minimal 2 karakter.' };
  }
  if (nickname.length > 18) {
    return { ok: false, error: 'Nama panggilan maksimal 18 karakter.' };
  }
  return { ok: true, nickname };
}

export function validateTurnTimer(raw: unknown): TurnTimerOption {
  if (raw === 20 || raw === 30) return raw;
  return null;
}

export function validateGameType(raw: unknown): GameType {
  // Currently only capsa-banting is playable in MVP; multi-game slots extend here later.
  return raw === 'capsa-banting' ? 'capsa-banting' : 'capsa-banting';
}

export async function cleanupStaleRooms(now = Date.now()): Promise<void> {
  const supabase = getSupabaseServerClient();
  if (!supabase) {
    const store = getMemoryStore();
    for (const [code, room] of store.entries()) {
      if (now - room.updatedAt > ROOM_TTL_MS) {
        store.delete(code);
      }
    }
    return;
  }

  const cutoffIso = new Date(now - ROOM_TTL_MS).toISOString();
  await supabase.from('rooms').delete().lt('updated_at', cutoffIso);
}

export async function getRoom(rawCode: string): Promise<RoomState | null> {
  const code = normalizeRoomCode(rawCode);
  if (!isValidRoomCode(code)) return null;

  const supabase = getSupabaseServerClient();
  if (!supabase) {
    const room = getMemoryStore().get(code);
    return room ? structuredClone(room) : null;
  }

  const { data, error } = await supabase
    .from('rooms')
    .select('state')
    .eq('code', code)
    .maybeSingle();

  if (error) throw new Error(`Gagal memuat ruangan: ${error.message}`);
  return (data?.state as RoomState | undefined) ?? null;
}

export async function createRoom(room: RoomState): Promise<RoomState> {
  await cleanupStaleRooms(room.createdAt);

  const supabase = getSupabaseServerClient();
  if (!supabase) {
    const store = getMemoryStore();
    if (store.has(room.roomCode)) {
      throw new Error('CONFLICT');
    }
    store.set(room.roomCode, structuredClone(room));
    return structuredClone(room);
  }

  const { error } = await supabase.from('rooms').insert({
    code: room.roomCode,
    game_type: room.gameType,
    version: room.version,
    state: room,
    created_at: new Date(room.createdAt).toISOString(),
    updated_at: new Date(room.updatedAt).toISOString(),
  });

  if (error) {
    if (error.code === '23505') throw new Error('CONFLICT');
    throw new Error(`Gagal membuat ruangan: ${error.message}`);
  }
  return room;
}

export async function saveRoomOptimistic(
  expectedVersion: number,
  nextRoom: RoomState,
): Promise<{ ok: true; room: RoomState } | { ok: false; conflict: true }> {
  const supabase = getSupabaseServerClient();
  if (!supabase) {
    const store = getMemoryStore();
    const current = store.get(nextRoom.roomCode);
    if (!current || current.version !== expectedVersion) {
      return { ok: false, conflict: true };
    }
    store.set(nextRoom.roomCode, structuredClone(nextRoom));
    return { ok: true, room: structuredClone(nextRoom) };
  }

  const { data, error } = await supabase
    .from('rooms')
    .update({
      version: nextRoom.version,
      state: nextRoom,
      updated_at: new Date(nextRoom.updatedAt).toISOString(),
    })
    .eq('code', nextRoom.roomCode)
    .eq('version', expectedVersion)
    .select('state')
    .maybeSingle();

  if (error) throw new Error(`Gagal menyimpan ruangan: ${error.message}`);
  if (!data) return { ok: false, conflict: true };
  return { ok: true, room: data.state as RoomState };
}

export async function deleteRoom(rawCode: string): Promise<void> {
  const code = normalizeRoomCode(rawCode);
  const supabase = getSupabaseServerClient();
  if (!supabase) {
    getMemoryStore().delete(code);
    return;
  }
  await supabase.from('rooms').delete().eq('code', code);
}

export type MutationResult =
  | { ok: true; room: RoomState | null; changed: boolean }
  | { ok: false; status: number; error: string };

export async function mutateRoom(
  rawCode: string,
  mutator: (room: RoomState) =>
    | { ok: true; room: RoomState | null; changed?: boolean }
    | { ok: false; status: number; error: string },
): Promise<MutationResult> {
  for (let attempt = 0; attempt < 2; attempt += 1) {
    const current = await getRoom(rawCode);
    if (!current) {
      return {
        ok: false,
        status: 404,
        error: 'Ruangan tidak ditemukan. Periksa kembali kode dari temanmu.',
      };
    }

    const result = mutator(current);
    if (!result.ok) return result;

    if (result.changed === false) {
      return { ok: true, room: result.room, changed: false };
    }

    if (result.room === null) {
      await deleteRoom(current.roomCode);
      return { ok: true, room: null, changed: true };
    }

    const saved = await saveRoomOptimistic(current.version, result.room);
    if (saved.ok) {
      await broadcastRoomUpdate(saved.room.roomCode, saved.room.version);
      return { ok: true, room: saved.room, changed: true };
    }
  }

  return {
    ok: false,
    status: 409,
    error: 'Terjadi perubahan bersamaan di ruangan. Coba ulangi sebentar lagi.',
  };
}

export function jsonNoStore(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-store',
    },
  });
}
