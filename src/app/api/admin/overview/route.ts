import { requireAdmin } from '@/lib/account/server';
import { buildPaginationMeta, parsePagination } from '@/lib/admin/pagination';
import { getSiteSettings } from '@/lib/cms/server';
import { isPaymentEnabled } from '@/lib/config/authFlags';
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

    const { searchParams } = new URL(request.url);
    const roomPage = parsePagination(searchParams, {
      pageKey: 'roomPage',
      pageSizeKey: 'roomPageSize',
      defaultPageSize: 10,
    });
    const feedbackPage = parsePagination(searchParams, {
      pageKey: 'feedbackPage',
      pageSizeKey: 'feedbackPageSize',
      defaultPageSize: 10,
    });

    const [settings, usersCountRes, vipCountRes, roomsRes, feedbackRes] = await Promise.all([
      getSiteSettings(),
      supabase.from('profiles').select('user_id', { count: 'exact', head: true }),
      supabase
        .from('profiles')
        .select('user_id', { count: 'exact', head: true })
        .or(`is_lifetime_vip.eq.true,club_pass_until.gt.${new Date().toISOString()}`),
      supabase
        .from('rooms')
        .select('code, game_type, state, updated_at', { count: 'exact' })
        .order('updated_at', { ascending: false })
        .range(roomPage.from, roomPage.to),
      supabase
        .from('feedback')
        .select('id, name, contact, category, message, created_at', { count: 'exact' })
        .order('created_at', { ascending: false })
        .range(feedbackPage.from, feedbackPage.to),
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

    const roomsTotal = roomsRes.count ?? rooms.length;
    const feedbackTotal = feedbackRes.count ?? feedbacks.length;

    return jsonNoStore({
      settings,
      paymentEnabled: isPaymentEnabled(),
      metrics: {
        totalUsers: usersCountRes.count ?? 0,
        vipUsers: vipCountRes.count ?? 0,
        activeRooms: roomsTotal,
        totalFeedback: feedbackTotal,
      },
      rooms,
      roomsPagination: buildPaginationMeta(roomPage.page, roomPage.pageSize, roomsTotal),
      feedbacks,
      feedbacksPagination: buildPaginationMeta(
        feedbackPage.page,
        feedbackPage.pageSize,
        feedbackTotal,
      ),
    });
  } catch (err) {
    console.error('[GET /api/admin/overview]', err);
    return jsonNoStore({ error: 'Gagal memuat ringkasan admin.' }, 500);
  }
}
