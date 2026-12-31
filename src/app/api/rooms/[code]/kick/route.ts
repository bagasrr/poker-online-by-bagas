import { getAppMode } from '@/lib/config/appMode';
import { sanitizeRoomForPlayer } from '@/lib/games/capsa-banting/engine';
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
    const targetPlayerId = typeof body.targetPlayerId === 'string' ? body.targetPlayerId.trim() : '';
    let myId = '';

    const result = await mutateRoom(code, (room) => {
      const me = room.players.find((p) => p.token === token);
      if (!me) {
        return { ok: false, status: 401, error: 'Kamu tidak berada di ruangan ini.' };
      }
      if (!me.isHost) {
        return { ok: false, status: 403, error: 'Hanya pembuat ruangan yang dapat mengeluarkan pemain.' };
      }
      if (room.status !== 'lobby') {
        return { ok: false, status: 409, error: 'Tidak bisa mengeluarkan pemain saat permainan berlangsung.' };
      }
      if (!targetPlayerId || targetPlayerId === me.id) {
        return { ok: false, status: 400, error: 'Pemain yang dipilih tidak valid.' };
      }

      const target = room.players.find((p) => p.id === targetPlayerId);
      if (!target) {
        return { ok: false, status: 404, error: 'Pemain sudah keluar dari ruangan.' };
      }

      myId = me.id;
      const remaining = room.players.filter((p) => p.id !== targetPlayerId);
      return {
        ok: true,
        room: {
          ...room,
          version: room.version + 1,
          players: remaining,
          lastActionText: `${target.nickname} dikeluarkan dari ruangan.`,
          updatedAt: Date.now(),
        },
      };
    });

    if (!result.ok || !result.room) {
      return jsonNoStore(
        { error: result.ok ? 'Ruangan tidak ditemukan.' : result.error },
        result.ok ? 404 : result.status,
      );
    }

    return jsonNoStore({ state: sanitizeRoomForPlayer(result.room, myId, Date.now(), getAppMode()) });
  } catch (err) {
    console.error('[POST /api/rooms/[code]/kick]', err);
    return jsonNoStore({ error: 'Gagal mengeluarkan pemain. Silakan coba lagi.' }, 500);
  }
}
