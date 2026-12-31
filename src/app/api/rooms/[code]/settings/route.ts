import { getAppMode } from '@/lib/config/appMode';
import { sanitizeRoomForPlayer } from '@/lib/games/capsa-banting/engine';
import { jsonNoStore, mutateRoom, validateTurnTimer } from '@/lib/rooms/store';

export const dynamic = 'force-dynamic';

export async function PATCH(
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
    const hasTimer = Object.prototype.hasOwnProperty.call(body, 'turnTimerSeconds');
    const hasVisibility = typeof body.isPublic === 'boolean';
    const nextTimer = hasTimer ? validateTurnTimer(body.turnTimerSeconds) : undefined;
    let myId = '';

    const result = await mutateRoom(code, (room) => {
      const me = room.players.find((p) => p.token === token);
      if (!me) {
        return { ok: false, status: 401, error: 'Kamu tidak berada di ruangan ini.' };
      }
      if (!me.isHost) {
        return { ok: false, status: 403, error: 'Hanya pembuat ruangan yang dapat mengubah pengaturan.' };
      }
      if (room.status !== 'lobby') {
        return { ok: false, status: 409, error: 'Pengaturan hanya bisa diubah sebelum permainan dimulai.' };
      }

      myId = me.id;
      const now = Date.now();
      const turnTimerSeconds = hasTimer ? nextTimer! : room.turnTimerSeconds;
      const isPublic = hasVisibility ? (body.isPublic as boolean) : Boolean(room.isPublic);

      const updates: string[] = [];
      if (hasTimer) {
        updates.push(
          `Batas waktu diubah menjadi ${turnTimerSeconds === null ? 'Tanpa Batas' : `${turnTimerSeconds} detik`}.`,
        );
      }
      if (hasVisibility) {
        updates.push(
          isPublic
            ? 'Ruangan dibuka untuk Publik (tampil di daftar ruangan).'
            : 'Ruangan diubah menjadi Privat (hanya lewat kode/link).',
        );
      }

      return {
        ok: true,
        room: {
          ...room,
          version: room.version + 1,
          turnTimerSeconds,
          isPublic,
          players: room.players.map((p) =>
            p.id === me.id ? { ...p, lastSeenAt: now, isConnected: true, disconnectedAt: undefined } : p,
          ),
          lastActionText: updates.join(' ') || room.lastActionText,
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

    return jsonNoStore({ state: sanitizeRoomForPlayer(result.room, myId, Date.now(), getAppMode()) });
  } catch (err) {
    console.error('[PATCH /api/rooms/[code]/settings]', err);
    return jsonNoStore({ error: 'Gagal menyimpan pengaturan ruangan.' }, 500);
  }
}
