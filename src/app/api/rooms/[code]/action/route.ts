import { getAppMode } from '@/lib/config/appMode';
import { chooseBotMove } from '@/lib/games/capsa-banting/bot';
import {
  applyPass,
  applyPlay,
  applyTimeout,
  sanitizeRoomForPlayer,
} from '@/lib/games/capsa-banting/engine';
import { getIntroPhase, isValidCard } from '@/lib/games/capsa-banting/types';
import { jsonNoStore, mutateRoom } from '@/lib/rooms/store';

export const dynamic = 'force-dynamic';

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
    const actionType = body.type;
    let myId = '';
    let leftRoom = false;
    const now = Date.now();

    const result = await mutateRoom(code, (room) => {
      const me = room.players.find((p) => p.token === token);
      if (!me) {
        return { ok: false, status: 401, error: 'Kamu tidak berada di ruangan ini.' };
      }
      myId = me.id;

      if (actionType === 'leave') {
        leftRoom = true;
        if (room.status === 'lobby' || room.status === 'finished') {
          const remaining = room.players.filter((p) => p.id !== me.id);
          if (remaining.length === 0) {
            return { ok: true, room: null };
          }
          const needsHost = me.isHost;
          const promoted = remaining
            .sort((a, b) => a.seatIndex - b.seatIndex)
            .map((p, idx) => ({
              ...p,
              isHost: needsHost ? idx === 0 : p.isHost,
              hand: room.status === 'finished' ? [] : p.hand,
            }));
          return {
            ok: true,
            room: {
              ...room,
              status: 'lobby',
              version: room.version + 1,
              players: promoted,
              currentTurnSeat: null,
              turnExpiresAt: null,
              countdownEndsAt: null,
              passedSeats: [],
              lastPlay: null,
              tablePile: [],
              finishOrder: [],
              rematchReadyIds: [],
              winnerId: null,
              winnerSeat: null,
              lastActionText: `${me.nickname} keluar dari meja.`,
              updatedAt: now,
            },
          };
        }

        // In-game leave (either already finished watching or mid-hand) marks disconnected so game finishes cleanly
        return {
          ok: true,
          room: {
            ...room,
            version: room.version + 1,
            players: room.players.map((p) =>
              p.id === me.id ? { ...p, isConnected: false } : p,
            ),
            lastActionText:
              me.hand.length === 0
                ? `${me.nickname} sudah selesai dan meninggalkan meja.`
                : `${me.nickname} meninggalkan meja sementara.`,
            updatedAt: now,
          },
        };
      }

      if (actionType === 'rematch-ready') {
        if (room.status !== 'finished') {
          return { ok: true, room, changed: false };
        }
        if (room.rematchReadyIds.includes(me.id)) {
          return { ok: true, room, changed: false };
        }
        return {
          ok: true,
          room: {
            ...room,
            version: room.version + 1,
            rematchReadyIds: [...room.rematchReadyIds, me.id],
            lastActionText: `${me.nickname} siap ikut ronde berikutnya.`,
            updatedAt: now,
          },
        };
      }

      if (actionType === 'timeout') {
        const res = applyTimeout(room, now);
        if (!res.ok) return { ok: false, status: 400, error: res.error };
        return { ok: true, room: res.room, changed: res.room.version !== room.version };
      }

      if (actionType === 'bot-step') {
        if (room.status !== 'playing' || room.currentTurnSeat === null) {
          return { ok: true, room, changed: false };
        }
        if (getIntroPhase(room.countdownEndsAt, now) !== 'done') {
          return { ok: true, room, changed: false };
        }
        const active = room.players.find((p) => p.seatIndex === room.currentTurnSeat);
        if (!active?.isBot) {
          return { ok: true, room, changed: false };
        }
        const move = chooseBotMove(room, active.seatIndex);
        const res =
          move.type === 'play'
            ? applyPlay(room, active.seatIndex, move.cards, now)
            : applyPass(room, active.seatIndex, now);
        if (!res.ok) return { ok: false, status: 400, error: res.error };
        return { ok: true, room: res.room };
      }

      if (actionType === 'pass') {
        const res = applyPass(room, me.seatIndex, now);
        if (!res.ok) return { ok: false, status: 400, error: res.error };
        return { ok: true, room: res.room };
      }

      if (actionType === 'play') {
        if (!Array.isArray(body.cards) || body.cards.length === 0 || !body.cards.every(isValidCard)) {
          return { ok: false, status: 400, error: 'Kartu yang dipilih tidak valid.' };
        }
        const res = applyPlay(room, me.seatIndex, body.cards, now);
        if (!res.ok) return { ok: false, status: 400, error: res.error };
        return { ok: true, room: res.room };
      }

      return { ok: false, status: 400, error: 'Aksi tidak dikenali.' };
    });

    if (!result.ok) {
      return jsonNoStore({ error: result.error }, result.status);
    }

    if (leftRoom || !result.room) {
      return jsonNoStore({ left: true });
    }

    return jsonNoStore({ state: sanitizeRoomForPlayer(result.room, myId, Date.now(), getAppMode()) });
  } catch (err) {
    console.error('[POST /api/rooms/[code]/action]', err);
    return jsonNoStore({ error: 'Gagal memproses langkah permainan. Silakan coba lagi.' }, 500);
  }
}
