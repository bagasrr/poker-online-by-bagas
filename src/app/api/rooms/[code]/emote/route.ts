import { randomUUID } from 'node:crypto';
import { getRoom, jsonNoStore } from '@/lib/rooms/store';
import { isValidEmoteId, type RoomEmoteEvent } from '@/lib/social/catalog';
import { broadcastRoomEmote } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

// ponytail: in-memory per-instance cooldown (1.5s) is plenty for casual 4-player emote spam;
// upgrade to Upstash/Redis rate-limit only if abuse appears across serverless instances.
const lastEmoteByPlayer = new Map<string, number>();
const EMOTE_COOLDOWN_MS = 1400;

export async function POST(
  request: Request,
  context: { params: Promise<{ code: string }> },
): Promise<Response> {
  try {
    const { code } = await context.params;
    const token = request.headers.get('x-player-token')?.trim() ?? '';
    if (!token) {
      return jsonNoStore({ error: 'Sesi pemain tidak ditemukan. Masuk ulang ke ruangan.' }, 401);
    }

    const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
    if (!isValidEmoteId(body.emoteId)) {
      return jsonNoStore({ error: 'Stiker reaksi tidak dikenal.' }, 400);
    }

    const room = await getRoom(code);
    if (!room) {
      return jsonNoStore({ error: 'Ruangan tidak ditemukan.' }, 404);
    }

    const player = room.players.find((p) => p.token === token);
    if (!player) {
      return jsonNoStore({ error: 'Kamu tidak berada di ruangan ini.' }, 401);
    }

    const now = Date.now();
    const prevSent = lastEmoteByPlayer.get(player.id) ?? 0;
    if (now - prevSent < EMOTE_COOLDOWN_MS) {
      return jsonNoStore({ error: 'Tunggu sebentar sebelum kirim stiker lagi.' }, 429);
    }
    lastEmoteByPlayer.set(player.id, now);

    const event: RoomEmoteEvent = {
      id: randomUUID(),
      seatIndex: player.seatIndex,
      nickname: player.nickname,
      emoteId: body.emoteId,
      sentAt: now,
    };

    await broadcastRoomEmote(room.roomCode, event);
    return jsonNoStore({ ok: true, event });
  } catch (err) {
    console.error('[POST /api/rooms/[code]/emote]', err);
    return jsonNoStore({ error: 'Gagal mengirim stiker reaksi.' }, 500);
  }
}
