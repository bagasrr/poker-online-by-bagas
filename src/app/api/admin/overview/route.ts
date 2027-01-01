import { requireAdmin } from '@/lib/account/server';
import { getSiteSettings } from '@/lib/cms/server';
import type { RoomState } from '@/lib/games/capsa-banting/types';
import { jsonNoStore } from '@/lib/rooms/store';
import { getSupabaseServerClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

export async function GET(request: Request): Promise<Response> {
  try {
    const guard = await requireAdmin(request);
    if (!guard.ok) return jsonNoStore({ error: guard.error }, guard.status);
    const supabase = getSupabaseServerClient();
    if (!supabase) return jsonNoStore({ error: 'Database belum aktif.' }, 503);

    const [
      settings,
      usersCountRes,
      vipCountRes,
      roomsRes,
      feedbackRes,
    ] = await Promise.all([
      getSiteSettings(),
      supabase.from('profiles').select('user_id', { count: 'exact', head: true }),
      supabase
        .from('profiles')
        .select('user_id', { count: 'exact', head: true })
        .or(`is_lifetime_vip.eq.true,club_pass_until.gt.${new Date().toISOString()}`),
      supabase
        .from('rooms')
        .select('code, game_type, state, updated_at')
        .order('updated_at', { ascending: false })
        .limit(40),
      supabase
        .from('feedback')
        .select('id, name, contact, category, message, created_at')
        .order('created_at', { ascending: false })
        .limit(30),
    ]);

    const rooms = (roomsRes.data ?? []).map((row) => {
      const state = row.state as RoomState | null;
      const host = state?.players?.find((p) => p.isHost) ?? state?.players?.[0];
      return {
        roomCode: String(row.code),
        gameType: String(row.game_type ?? state?.gameType ?? 'capsa-banting'),
        hostNickname: host?.nickname ?? 'Host',
        playerCount: state?.players?.length ?? 0,
        status: state?.status ?? 'lobby',
        isPublic: Boolean(state?.isPublic),
        updatedAt: String(row.updated_at),
      };
    });

    const feedbacks = (feedbackRes.data ?? []).map((row) => ({
      id: Number(row.id),
      name: String(row.name ?? 'Anonim'),
      contact: row.contact ? String(row.contact) : null,
      category: String(row.category ?? 'saran'),
      message: String(row.message ?? ''),
      createdAt: String(row.created_at),
    }));

    return jsonNoStore({
      settings,
      metrics: {
        totalUsers: usersCountRes.count ?? 0,
        vipUsers: vipCountRes.count ?? 0,
        activeRooms: rooms.length,
        totalFeedback: feedbacks.length,
      },
      rooms,
      feedbacks,
    });
  } catch (err) {
    console.error('[GET /api/admin/overview]', err);
    return jsonNoStore({ error: 'Gagal memuat ringkasan admin.' }, 500);
  }
}
