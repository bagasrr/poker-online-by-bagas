import { requireAdmin } from '@/lib/account/server';
import { jsonNoStore } from '@/lib/rooms/store';
import { isClubPassActive } from '@/lib/shop/catalog';
import { getSupabaseServerClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

export async function GET(request: Request): Promise<Response> {
  try {
    const guard = await requireAdmin(request);
    if (!guard.ok) return jsonNoStore({ error: guard.error }, guard.status);
    const supabase = getSupabaseServerClient();
    if (!supabase) return jsonNoStore({ error: 'Database belum aktif.' }, 503);

    const q = new URL(request.url).searchParams.get('q')?.trim().toLowerCase() ?? '';
    const [{ data: profiles, error }, authList] = await Promise.all([
      supabase
        .from('profiles')
        .select('user_id, display_name, role, is_lifetime_vip, coins, rank_points, club_pass_until, created_at')
        .order('created_at', { ascending: false })
        .limit(100),
      supabase.auth.admin.listUsers({ page: 1, perPage: 100 }),
    ]);

    if (error) {
      console.error('[GET /api/admin/users]', error);
      return jsonNoStore({ error: 'Gagal memuat daftar pengguna.' }, 500);
    }

    const emailById = new Map<string, string>();
    for (const u of authList.data?.users ?? []) {
      if (u.email) emailById.set(u.id, u.email);
    }

    const users = (profiles ?? [])
      .map((row) => {
        const userId = String(row.user_id);
        const email = emailById.get(userId) ?? null;
        const clubPassUntil = typeof row.club_pass_until === 'string' ? row.club_pass_until : null;
        const isLifetimeVip = Boolean(row.is_lifetime_vip);
        return {
          userId,
          email,
          displayName: String(row.display_name ?? 'Pemain'),
          role: row.role === 'admin' ? 'admin' : 'user',
          isLifetimeVip,
          isVip: isLifetimeVip || isClubPassActive(clubPassUntil),
          clubPassUntil,
          coins: Number(row.coins ?? 0),
          rankPoints: Number(row.rank_points ?? 0),
          createdAt: String(row.created_at),
        };
      })
      .filter((u) => {
        if (!q) return true;
        return (
          u.displayName.toLowerCase().includes(q) ||
          (u.email?.toLowerCase().includes(q) ?? false)
        );
      })
      .slice(0, 50);

    return jsonNoStore({ users });
  } catch (err) {
    console.error('[GET /api/admin/users]', err);
    return jsonNoStore({ error: 'Gagal memuat daftar pengguna.' }, 500);
  }
}

export async function PATCH(request: Request): Promise<Response> {
  try {
    const guard = await requireAdmin(request);
    if (!guard.ok) return jsonNoStore({ error: guard.error }, guard.status);
    const supabase = getSupabaseServerClient();
    if (!supabase) return jsonNoStore({ error: 'Database belum aktif.' }, 503);

    const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
    const userId = typeof body.userId === 'string' ? body.userId.trim() : '';
    if (!userId) return jsonNoStore({ error: 'ID pengguna wajib diisi.' }, 400);

    const updates: Record<string, unknown> = { updated_at: new Date().toISOString() };

    if (typeof body.role === 'string' && (body.role === 'admin' || body.role === 'user')) {
      if (userId === guard.user.id && body.role !== 'admin') {
        return jsonNoStore({ error: 'Tidak bisa mencabut akses Admin dari akunmu sendiri.' }, 400);
      }
      updates.role = body.role;
    }

    if (typeof body.isLifetimeVip === 'boolean') {
      updates.is_lifetime_vip = body.isLifetimeVip;
      updates.club_pass_until = body.isLifetimeVip ? '2099-12-31T23:59:59Z' : null;
    }

    if (body.grantVipDays !== undefined) {
      const days = Math.max(1, Math.min(365, Math.floor(Number(body.grantVipDays) || 30)));
      updates.club_pass_until = new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();
    }

    const { error } = await supabase.from('profiles').update(updates).eq('user_id', userId);
    if (error) {
      console.error('[PATCH /api/admin/users]', error);
      return jsonNoStore({ error: 'Gagal memperbarui status pengguna.' }, 500);
    }

    return jsonNoStore({ ok: true, message: 'Status pengguna berhasil diperbarui!' });
  } catch (err) {
    console.error('[PATCH /api/admin/users]', err);
    return jsonNoStore({ error: 'Gagal memperbarui status pengguna.' }, 500);
  }
}
