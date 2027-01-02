import { randomBytes, randomInt, randomUUID } from 'node:crypto';
import { createStructuredError, type ErrorCode } from '@/lib/errors/catalog';
export { validateEntryStake } from '@/lib/economy/pot';
import {
  type GameType,
  MAX_PLAYERS,
  type PublicRoomSummary,
  type RoomState,
  type TurnTimerOption,
} from '@/lib/games/capsa-banting/types';
import { defaultAvatarForSeat, sanitizeAvatarId } from '@/lib/social/catalog';
import { recordServerRoundStats } from '@/lib/account/server';
import { broadcastRoomUpdate, getSupabaseServerClient } from '@/lib/supabase/server';
import { reconcileRoomLifecycle } from './lifecycle';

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
  if (raw === 'domino-gaple') return 'domino-gaple';
  return 'capsa-banting';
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

export async function getRoom(rawCode: string, now = Date.now()): Promise<RoomState | null> {
  const code = normalizeRoomCode(rawCode);
  if (!isValidRoomCode(code)) return null;

  const supabase = getSupabaseServerClient();
  let room: RoomState | null = null;
  if (!supabase) {
    const found = getMemoryStore().get(code);
    room = found ? structuredClone(found) : null;
  } else {
    const { data, error } = await supabase
      .from('rooms')
      .select('state')
      .eq('code', code)
      .maybeSingle();

    if (error) throw new Error(`Gagal memuat ruangan: ${error.message}`);
    room = (data?.state as RoomState | undefined) ?? null;
  }

  if (!room) return null;

  const reconciled = reconcileRoomLifecycle(room, now);
  if (reconciled.action === 'delete') {
    await deleteRoom(code);
    return null;
  }
  if (reconciled.changed) {
    const saved = await saveRoomOptimistic(room.version, reconciled.room);
    if (saved.ok) {
      await broadcastRoomUpdate(saved.room.roomCode, saved.room.version);
      return saved.room;
    }
    return reconciled.room;
  }
  return room;
}

/**
 * Silent heartbeat update: refreshes player's lastSeenAt without bumping version or
 * triggering Realtime broadcasts (unless the player was previously marked disconnected).
 */
export async function touchPlayerHeartbeat(
  rawCode: string,
  playerToken: string,
  now = Date.now(),
): Promise<{ ok: true; alive: boolean } | { ok: false; status: number; error: string }> {
  const room = await getRoom(rawCode, now);
  if (!room) {
    return {
      ok: false,
      status: 404,
      error: 'Ruangan sudah tidak aktif.',
    };
  }
  const me = room.players.find((p) => p.token === playerToken);
  if (!me) {
    return { ok: false, status: 401, error: 'Kamu tidak berada di ruangan ini.' };
  }

  const wasDisconnected = !me.isConnected;
  const nextPlayers = room.players.map((p) =>
    p.id === me.id
      ? { ...p, isConnected: true, lastSeenAt: now, disconnectedAt: undefined }
      : p,
  );
  const nextRoom: RoomState = {
    ...room,
    version: wasDisconnected ? room.version + 1 : room.version,
    players: nextPlayers,
    ...(wasDisconnected
      ? { lastActionText: `${me.nickname} kembali terhubung ke meja.` }
      : {}),
    updatedAt: now,
  };

  const saved = await saveRoomOptimistic(room.version, nextRoom);
  if (saved.ok && wasDisconnected) {
    await broadcastRoomUpdate(saved.room.roomCode, saved.room.version);
  }
  return { ok: true, alive: true };
}

export interface PaginatedPublicRoomsResult {
  rooms: PublicRoomSummary[];
  total: number;
  offset: number;
  limit: number;
  hasMore: boolean;
}

/**
 * Lists active public rooms currently waiting for players in lobby with offset/limit pagination.
 * Reconciles and purges abandoned rooms automatically; NEVER returns hands or tokens.
 */
export async function listPublicRoomsPaginated(options?: {
  offset?: number;
  limit?: number;
  includeSpectatable?: boolean;
  now?: number;
}): Promise<PaginatedPublicRoomsResult> {
  const now = options?.now ?? Date.now();
  const offset = Math.max(0, Math.floor(options?.offset ?? 0));
  const limit = Math.min(50, Math.max(1, Math.floor(options?.limit ?? 10)));
  const includeSpectatable = options?.includeSpectatable === true;

  await cleanupStaleRooms(now);

  // ponytail: reconciles up to 120 recent rooms in app code; promote is_public & status columns if >120 concurrent lobbies.
  const supabase = getSupabaseServerClient();
  let candidates: RoomState[] = [];
  if (!supabase) {
    candidates = [...getMemoryStore().values()].map((r) => structuredClone(r));
  } else {
    const { data, error } = await supabase
      .from('rooms')
      .select('state')
      .order('updated_at', { ascending: false })
      .limit(120);

    if (error) throw new Error(`Gagal memuat daftar ruangan: ${error.message}`);
    candidates = (data ?? [])
      .map((row) => row.state as RoomState | null)
      .filter((r): r is RoomState => Boolean(r));
  }

  const summaries: PublicRoomSummary[] = [];
  for (const room of candidates) {
    const reconciled = reconcileRoomLifecycle(room, now);
    if (reconciled.action === 'delete') {
      await deleteRoom(room.roomCode);
      continue;
    }

    let current = reconciled.room;
    if (reconciled.changed) {
      const saved = await saveRoomOptimistic(room.version, current);
      if (saved.ok) {
        current = saved.room;
        await broadcastRoomUpdate(current.roomCode, current.version);
      }
    }

    if (!current.isPublic) continue;
    const isOpenLobby = current.status === 'lobby' && current.players.length < MAX_PLAYERS;
    if (!isOpenLobby && !includeSpectatable) {
      continue;
    }

    const host = current.players.find((p) => p.isHost) ?? current.players[0];
    if (!host) continue;

    summaries.push({
      roomCode: current.roomCode,
      gameType: current.gameType,
      hostNickname: host.nickname,
      hostAvatar: host.avatar ? sanitizeAvatarId(host.avatar) : defaultAvatarForSeat(host.seatIndex),
      ...(host.avatarUrl ? { hostAvatarUrl: host.avatarUrl } : {}),
      playerCount: current.players.length,
      maxPlayers: MAX_PLAYERS,
      turnTimerSeconds: current.turnTimerSeconds,
      status: current.status,
      entryStake: current.entryStake ?? 0,
      ...(includeSpectatable ? { canSpectate: true } : {}),
      createdAt: current.createdAt,
    });
  }

  // Open lobbies closest to starting (3/4, 2/4, 1/4) first, then active playing rooms, newest first
  summaries.sort((a, b) => {
    const aOpen = a.status === 'lobby' && a.playerCount < a.maxPlayers ? 1 : 0;
    const bOpen = b.status === 'lobby' && b.playerCount < b.maxPlayers ? 1 : 0;
    if (bOpen !== aOpen) return bOpen - aOpen;
    if (b.playerCount !== a.playerCount) return b.playerCount - a.playerCount;
    return b.createdAt - a.createdAt;
  });

  const total = summaries.length;
  const pageRooms = summaries.slice(offset, offset + limit);
  return {
    rooms: pageRooms,
    total,
    offset,
    limit,
    hasMore: offset + pageRooms.length < total,
  };
}

export async function listPublicRooms(now = Date.now()): Promise<PublicRoomSummary[]> {
  const res = await listPublicRoomsPaginated({ offset: 0, limit: 50, now });
  return res.rooms;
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
      if (current.status !== 'finished' && saved.room.status === 'finished') {
        void recordServerRoundStats(saved.room).catch((err) => {
          console.error('[stats] failed to record server round stats:', err);
        });
      }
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
  let payload = body;
  if (status >= 400 && body && typeof body === 'object' && !Array.isArray(body)) {
    const obj = body as Record<string, unknown>;
    if ('error' in obj || 'code' in obj || 'message' in obj) {
      const structured = createStructuredError(status, {
        code: obj.code,
        message: obj.message,
        error: obj.error,
        fieldErrors:
          obj.fieldErrors && typeof obj.fieldErrors === 'object'
            ? (obj.fieldErrors as Record<string, string>)
            : undefined,
        traceId: typeof obj.traceId === 'string' ? obj.traceId : undefined,
      });
      payload = { ...obj, ...structured };
    }
  }
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-store',
    },
  });
}

export function jsonError(
  status: number,
  code: ErrorCode,
  opts?: { message?: string; fieldErrors?: Record<string, string> },
): Response {
  return jsonNoStore({ code, ...opts }, status);
}
