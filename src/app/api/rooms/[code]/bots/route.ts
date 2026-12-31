import { getAppMode } from '@/lib/config/appMode';
import { sanitizeRoomForPlayer } from '@/lib/games/capsa-banting/engine';
import { MAX_PLAYERS, type PlayerSeatState } from '@/lib/games/capsa-banting/types';
import { createPlayerIdentity, jsonNoStore, mutateRoom } from '@/lib/rooms/store';
import { defaultAvatarForSeat } from '@/lib/social/catalog';

export const dynamic = 'force-dynamic';

const BOT_NAMES = ['Bot Budi', 'Bot Citra', 'Bot Deni', 'Bot Sari'];

export async function POST(
  request: Request,
  context: { params: Promise<{ code: string }> },
): Promise<Response> {
  try {
    const appMode = getAppMode();
    if (appMode !== 'dev') {
      return jsonNoStore(
        { error: 'Bot hanya tersedia pada mode pengembangan. Undang teman untuk bermain bersama.' },
        403,
      );
    }

    const { code } = await context.params;
    const token = request.headers.get('x-player-token')?.trim() ?? '';
    if (!token) {
      return jsonNoStore({ error: 'Sesi pemain tidak ditemukan. Masuk ulang ke ruangan.' }, 401);
    }

    let myId = '';
    const now = Date.now();

    const result = await mutateRoom(code, (room) => {
      const me = room.players.find((p) => p.token === token);
      if (!me) {
        return { ok: false, status: 401, error: 'Kamu tidak berada di ruangan ini.' };
      }
      if (!me.isHost) {
        return { ok: false, status: 403, error: 'Hanya pembuat ruangan yang dapat menambahkan Bot.' };
      }
      if (room.status !== 'lobby') {
        return { ok: false, status: 409, error: 'Bot hanya bisa ditambahkan sebelum permainan dimulai.' };
      }

      myId = me.id;
      const missing = MAX_PLAYERS - room.players.length;
      if (missing <= 0) {
        return { ok: true, room, changed: false };
      }

      const usedSeats = new Set(room.players.map((p) => p.seatIndex));
      const usedNames = new Set(room.players.map((p) => p.nickname));
      const added: PlayerSeatState[] = [];

      for (let seat = 0; seat < MAX_PLAYERS; seat += 1) {
        if (usedSeats.has(seat)) continue;
        const identity = createPlayerIdentity();
        const botName =
          BOT_NAMES.find((n) => !usedNames.has(n)) ?? `Bot ${seat + 1}`;
        usedNames.add(botName);
        added.push({
          id: identity.id,
          token: `bot:${identity.token}`,
          nickname: botName,
          avatar: defaultAvatarForSeat(seat),
          seatIndex: seat,
          isHost: false,
          isBot: true,
          isConnected: true,
          hand: [],
        });
      }

      const players = [...room.players, ...added].sort((a, b) => a.seatIndex - b.seatIndex);
      return {
        ok: true,
        room: {
          ...room,
          version: room.version + 1,
          players,
          lastActionText: `${added.length} Bot ditambahkan. Meja siap dimulai (${players.length}/${MAX_PLAYERS}).`,
          updatedAt: now,
        },
      };
    });

    if (!result.ok || !result.room) {
      return jsonNoStore(
        { error: result.ok ? 'Ruangan tidak ditemukan.' : result.error },
        result.ok ? 404 : result.status,
      );
    }

    return jsonNoStore({ state: sanitizeRoomForPlayer(result.room, myId, Date.now(), appMode) });
  } catch (err) {
    console.error('[POST /api/rooms/[code]/bots]', err);
    return jsonNoStore({ error: 'Gagal menambahkan Bot. Silakan coba lagi.' }, 500);
  }
}
