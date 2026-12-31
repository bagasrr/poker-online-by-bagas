import { getAppMode } from '@/lib/config/appMode';
import { sanitizeRoomForPlayer } from '@/lib/games/capsa-banting/engine';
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
      // Public preview only for invite-link landing page — zero hands or private tokens exposed.
      return jsonNoStore({
        joined: false,
        roomCode: room.roomCode,
        gameType: room.gameType,
        playerCount: room.players.length,
        maxPlayers: MAX_PLAYERS,
        status: room.status,
      });
    }

    const state = sanitizeRoomForPlayer(room, me.id, Date.now(), getAppMode());
    return jsonNoStore({ joined: true, state });
  } catch (err) {
    console.error('[GET /api/rooms/[code]]', err);
    return jsonNoStore({ error: 'Gagal memuat data ruangan. Silakan coba lagi.' }, 500);
  }
}
