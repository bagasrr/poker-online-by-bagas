import { getAppMode } from '@/lib/config/appMode';
import { sanitizeRoomForPlayer, startRound } from '@/lib/games/capsa-banting/engine';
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

    let myId = '';
    const now = Date.now();

    const result = await mutateRoom(code, (room) => {
      const me = room.players.find((p) => p.token === token);
      if (!me) {
        return { ok: false, status: 401, error: 'Kamu tidak berada di ruangan ini.' };
      }
      if (!me.isHost) {
        return { ok: false, status: 403, error: 'Hanya pembuat ruangan yang dapat memulai permainan.' };
      }
      if (room.status === 'starting' || room.status === 'playing') {
        return { ok: false, status: 409, error: 'Permainan sedang berlangsung.' };
      }

      const started = startRound(room, { now });
      if (!started.ok) {
        return { ok: false, status: 400, error: started.error };
      }
      myId = me.id;
      return { ok: true, room: started.room };
    });

    if (!result.ok || !result.room) {
      return jsonNoStore(
        { error: result.ok ? 'Ruangan tidak ditemukan.' : result.error },
        result.ok ? 404 : result.status,
      );
    }

    return jsonNoStore({ state: sanitizeRoomForPlayer(result.room, myId, Date.now(), getAppMode()) });
  } catch (err) {
    console.error('[POST /api/rooms/[code]/start]', err);
    return jsonNoStore({ error: 'Gagal memulai permainan. Silakan coba lagi.' }, 500);
  }
}
