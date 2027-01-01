import { getAuthenticatedUser } from '@/lib/account/server';
import { getSiteSettings } from '@/lib/cms/server';
import { getAppMode } from '@/lib/config/appMode';
import { isServerLoginRequired } from '@/lib/config/authFlags';
import {
  sanitizeRoomForPlayer,
  sanitizeRoomForSpectator,
} from '@/lib/games/capsa-banting/engine';
import { MAX_PLAYERS } from '@/lib/games/capsa-banting/types';
import { getRoom, jsonNoStore } from '@/lib/rooms/store';

export const dynamic = 'force-dynamic';

export async function GET(
  request: Request,
  context: { params: Promise<{ code: string }> },
): Promise<Response> {
  try {
    const { code } = await context.params;
    const room = await getRoom(code);
    if (!room) {
      return jsonNoStore(
        { error: 'Ruangan tidak ditemukan atau sudah tidak aktif. Buat ruangan baru atau gabung ruangan lain.' },
        404,
      );
    }

    const playerToken = request.headers.get('x-player-token')?.trim() ?? '';
    const me = playerToken ? room.players.find((p) => p.token === playerToken) : undefined;

    if (!me) {
      const wantSpectate = new URL(request.url).searchParams.get('spectate') === '1';
      const settings = await getSiteSettings();
      const canSpectate = Boolean(room.isPublic && settings.spectateEnabled);

      if (wantSpectate) {
        if (!canSpectate) {
          return jsonNoStore(
            { error: 'Mode menonton tidak tersedia untuk ruangan ini.' },
            403,
          );
        }
        if (isServerLoginRequired()) {
          const authUser = await getAuthenticatedUser(request);
          if (!authUser) {
            return jsonNoStore(
              { error: 'Silakan masuk dengan akun Google terlebih dahulu untuk menonton ruangan publik.' },
              401,
            );
          }
        }
        return jsonNoStore({
          joined: false,
          spectating: true,
          state: sanitizeRoomForSpectator(room, Date.now()),
        });
      }

      // Public preview only for invite-link landing page — zero hands or private tokens exposed.
      return jsonNoStore({
        joined: false,
        roomCode: room.roomCode,
        gameType: room.gameType,
        playerCount: room.players.length,
        maxPlayers: MAX_PLAYERS,
        status: room.status,
        isPublic: Boolean(room.isPublic),
        canSpectate,
      });
    }

    const state = sanitizeRoomForPlayer(room, me.id, Date.now(), getAppMode());
    return jsonNoStore({ joined: true, state });
  } catch (err) {
    console.error('[GET /api/rooms/[code]]', err);
    return jsonNoStore({ error: 'Gagal memuat data ruangan. Silakan coba lagi.' }, 500);
  }
}
