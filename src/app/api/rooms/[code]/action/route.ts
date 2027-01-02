import { isUserBannedById } from '@/lib/account/server';
import { getAppMode } from '@/lib/config/appMode';
import { chooseBotMove } from '@/lib/games/capsa-banting/bot';
import {
  applyPass,
  applyPlay,
  applyTimeout,
  sanitizeRoomForPlayer,
} from '@/lib/games/capsa-banting/engine';
import { getIntroPhase, isValidCard } from '@/lib/games/capsa-banting/types';
import {
  applyDominoPass,
  applyDominoPlay,
  applyDominoTimeout,
  chooseDominoBotMove,
  isValidDominoTile,
} from '@/lib/games/domino-gaple/engine';
import { pickNextHostId } from '@/lib/rooms/lifecycle';
import { getRoom, jsonNoStore, mutateRoom, touchPlayerHeartbeat } from '@/lib/rooms/store';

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
    const now = Date.now();

    // Fast silent heartbeat: updates lastSeenAt without bumping room version or broadcasting
    if (actionType === 'ping') {
      const hb = await touchPlayerHeartbeat(code, token, now);
      if (!hb.ok) {
        return jsonNoStore({ error: hb.error }, hb.status);
      }
      return jsonNoStore({ ok: true });
    }

    // Block banned players from taking active gameplay actions (still allow leave/disconnect)
    if (
      actionType !== 'leave' &&
      actionType !== 'disconnect' &&
      actionType !== 'bot-step' &&
      actionType !== 'timeout'
    ) {
      const snap = await getRoom(code, now);
      const actor = snap?.players.find((p) => p.token === token);
      if (actor?.userId) {
        const ban = await isUserBannedById(actor.userId);
        if (ban.banned) {
          return jsonNoStore(
            {
              error: ban.reason
                ? `Akun kamu sedang dibatasi oleh Admin. Alasan: ${ban.reason}`
                : 'Akun kamu sedang dibatasi sementara oleh Admin FeltCrew.',
            },
            403,
          );
        }
      }
    }

    let myId = '';
    let leftRoom = false;

    const result = await mutateRoom(code, (room) => {
      const me = room.players.find((p) => p.token === token);
      if (!me) {
        return { ok: false, status: 401, error: 'Kamu tidak berada di ruangan ini.' };
      }
      myId = me.id;

      // Tab close / mobile background disconnect beacon (18s grace allows normal page refresh)
      if (actionType === 'disconnect') {
        if (!me.isConnected) {
          return { ok: true, room, changed: false };
        }
        return {
          ok: true,
          room: {
            ...room,
            version: room.version + 1,
            players: room.players.map((p) =>
              p.id === me.id ? { ...p, isConnected: false, disconnectedAt: now } : p,
            ),
            updatedAt: now,
          },
        };
      }

      if (actionType === 'leave') {
        leftRoom = true;
        if (room.status === 'lobby' || room.status === 'finished') {
          const remaining = room.players.filter((p) => p.id !== me.id);
          const remainingHumans = remaining.filter((p) => !p.isBot);
          if (remainingHumans.length === 0) {
            return { ok: true, room: null };
          }
          const nextHostId = me.isHost ? pickNextHostId(remaining, now) : remaining.find((p) => p.isHost)?.id ?? pickNextHostId(remaining, now);
          const promoted = remaining
            .sort((a, b) => a.seatIndex - b.seatIndex)
            .map((p) => ({
              ...p,
              isHost: nextHostId !== null && p.id === nextHostId,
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

        // In-game leave marks disconnected immediately (and transfers host if needed)
        let nextPlayers = room.players.map((p) =>
          p.id === me.id ? { ...p, isConnected: false, disconnectedAt: now - 60_000 } : p,
        );
        if (me.isHost) {
          const nextHostId = pickNextHostId(nextPlayers, now);
          if (nextHostId) {
            nextPlayers = nextPlayers.map((p) => ({ ...p, isHost: p.id === nextHostId }));
          }
        }
        return {
          ok: true,
          room: {
            ...room,
            version: room.version + 1,
            players: nextPlayers,
            lastActionText:
              me.hand.length === 0
                ? `${me.nickname} sudah selesai dan meninggalkan meja.`
                : `${me.nickname} meninggalkan meja sementara.`,
            updatedAt: now,
          },
        };
      }

      const touchMe = (target: typeof room) => ({
        ...target,
        players: target.players.map((p) =>
          p.id === me.id
            ? { ...p, isConnected: true, lastSeenAt: now, disconnectedAt: undefined }
            : p,
        ),
      });

      if (actionType === 'rematch-ready') {
        if (room.status !== 'finished') {
          return { ok: true, room, changed: false };
        }
        if (room.rematchReadyIds.includes(me.id)) {
          return { ok: true, room, changed: false };
        }
        return {
          ok: true,
          room: touchMe({
            ...room,
            version: room.version + 1,
            rematchReadyIds: [...room.rematchReadyIds, me.id],
            lastActionText: `${me.nickname} siap ikut ronde berikutnya.`,
            updatedAt: now,
          }),
        };
      }

      if (actionType === 'timeout') {
        const res =
          room.gameType === 'domino-gaple'
            ? applyDominoTimeout(room, now)
            : applyTimeout(room, now);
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
        if (room.gameType === 'domino-gaple') {
          const move = chooseDominoBotMove(room);
          const res =
            move.type === 'play'
              ? applyDominoPlay(room, active.seatIndex, move.tile, move.side, now)
              : applyDominoPass(room, active.seatIndex, now);
          if (!res.ok) return { ok: false, status: 400, error: res.error };
          return { ok: true, room: res.room };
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
        const res =
          room.gameType === 'domino-gaple'
            ? applyDominoPass(touchMe(room), me.seatIndex, now)
            : applyPass(touchMe(room), me.seatIndex, now);
        if (!res.ok) return { ok: false, status: 400, error: res.error };
        return { ok: true, room: res.room };
      }

      if (actionType === 'play-domino') {
        if (room.gameType !== 'domino-gaple') {
          return { ok: false, status: 400, error: 'Ruangan ini bukan Domino Gaple.' };
        }
        if (!isValidDominoTile(body.tile)) {
          return { ok: false, status: 400, error: 'Kartu domino tidak valid.' };
        }
        const side = body.side === 'right' ? 'right' : 'left';
        const res = applyDominoPlay(touchMe(room), me.seatIndex, body.tile, side, now);
        if (!res.ok) return { ok: false, status: 400, error: res.error };
        return { ok: true, room: res.room };
      }

      if (actionType === 'play') {
        if (!Array.isArray(body.cards) || body.cards.length === 0 || !body.cards.every(isValidCard)) {
          return { ok: false, status: 400, error: 'Kartu yang dipilih tidak valid.' };
        }
        const res = applyPlay(touchMe(room), me.seatIndex, body.cards, now);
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
