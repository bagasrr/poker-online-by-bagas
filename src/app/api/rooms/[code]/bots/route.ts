import { randomInt } from 'node:crypto';
import { getAppMode } from '@/lib/config/appMode';
import { sanitizeRoomForPlayer } from '@/lib/games/capsa-banting/engine';
import { MAX_PLAYERS, type PlayerSeatState } from '@/lib/games/capsa-banting/types';
import { createPlayerIdentity, jsonNoStore, mutateRoom } from '@/lib/rooms/store';
import { AVATAR_IDS } from '@/lib/social/catalog';

export const dynamic = 'force-dynamic';

const BOT_NAMES = [
  'Bot Budi',
  'Bot Citra',
  'Bot Deni',
  'Bot Sari',
  'Bot Raka',
  'Bot Naya',
  'Bot Dimas',
  'Bot Kiki',
  'Bot Tono',
  'Bot Mira',
  'Bot Galih',
  'Bot Wulan',
];

export async function POST(
  request: Request,
  context: { params: Promise<{ code: string }> },
): Promise<Response> {
  try {
    const appMode = getAppMode();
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
      if (room.players.length >= MAX_PLAYERS) {
        return { ok: false, status: 409, error: 'Ruangan sudah penuh (4/4 pemain).' };
      }

      const usedSeats = new Set(room.players.map((p) => p.seatIndex));
      let seatIndex = 0;
      while (usedSeats.has(seatIndex) && seatIndex < MAX_PLAYERS) seatIndex += 1;

      const usedNames = new Set(room.players.map((p) => p.nickname));
      const availableNames = BOT_NAMES.filter((n) => !usedNames.has(n));
      const botName =
        availableNames.length > 0
          ? availableNames[randomInt(availableNames.length)]!
          : `Bot ${seatIndex + 1}`;

      const usedAvatars = new Set(room.players.map((p) => p.avatar).filter(Boolean));
      const availableAvatars = AVATAR_IDS.filter((id) => !usedAvatars.has(id));
      const avatarPool = availableAvatars.length > 0 ? availableAvatars : AVATAR_IDS;
      const botAvatar = avatarPool[randomInt(avatarPool.length)]!;

      const identity = createPlayerIdentity();
      const newBot: PlayerSeatState = {
        id: identity.id,
        token: `bot:${identity.token}`,
        nickname: botName,
        avatar: botAvatar,
        seatIndex,
        isHost: false,
        isBot: true,
        isConnected: true,
        joinedAt: now,
        lastSeenAt: now,
        hand: [],
      };

      const players = [
        ...room.players.map((p) =>
          p.id === me.id
            ? { ...p, isConnected: true, lastSeenAt: now, disconnectedAt: undefined }
            : p,
        ),
        newBot,
      ].sort((a, b) => a.seatIndex - b.seatIndex);

      return {
        ok: true,
        room: {
          ...room,
          version: room.version + 1,
          players,
          lastActionText: `${botName} bergabung ke meja (${players.length}/${MAX_PLAYERS}).`,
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
