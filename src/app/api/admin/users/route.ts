import { requireAdmin } from '@/lib/account/server';
import { buildPaginationMeta, parsePagination } from '@/lib/admin/pagination';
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

    const { searchParams } = new URL(request.url);
    const { page, pageSize, from, to } = parsePagination(searchParams, { defaultPageSize: 10 });
    const q = searchParams.get('q')?.trim().toLowerCase() ?? '';

    const authListPromise = supabase.auth.admin.listUsers({ page: 1, perPage: 200 });
    let profilesQuery = supabase
      .from('profiles')
      .select(
        'user_id, display_name, role, is_lifetime_vip, coins, rank_points, club_pass_until, is_banned, banned_reason, banned_at, created_at',
        { count: 'exact' },
      )
      .order('created_at', { ascending: false });

    if (q) {
      // ponytail: searches display_name via ILIKE + email in auth list page 1 (200 users); add synced email column on profiles or RPC when >200 users.
      profilesQuery = profilesQuery.range(0, 199);
    } else {
      profilesQuery = profilesQuery.range(from, to);
    }

    const [{ data: profiles, count, error }, authList] = await Promise.all([
      profilesQuery,
      authListPromise,
    ]);

    if (error) {
      console.error('[GET /api/admin/users]', error);
      return jsonNoStore({ error: 'Gagal memuat daftar pengguna.' }, 500);
    }

    const emailById = new Map<string, string>();
    for (const u of authList.data?.users ?? []) {
      if (u.email) emailById.set(u.id, u.email);
    }

    const mapped = (profiles ?? []).map((row) => {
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
        isBanned: Boolean(row.is_banned),
        bannedReason: typeof row.banned_reason === 'string' ? row.banned_reason : null,
        bannedAt: typeof row.banned_at === 'string' ? row.banned_at : null,
        createdAt: String(row.created_at),
      };
    });

    if (q) {
      const filtered = mapped.filter(
        (u) =>
          u.displayName.toLowerCase().includes(q) ||
          (u.email?.toLowerCase().includes(q) ?? false),
      );
      return jsonNoStore({
        users: filtered.slice(from, to + 1),
        pagination: buildPaginationMeta(page, pageSize, filtered.length),
      });
    }

    return jsonNoStore({
      users: mapped,
      pagination: buildPaginationMeta(page, pageSize, count ?? mapped.length),
    });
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

    if (body.coinsDelta !== undefined) {
      const delta = Math.trunc(Number(body.coinsDelta));
      if (!Number.isFinite(delta) || delta === 0 || delta < -100_000 || delta > 100_000) {
        return jsonNoStore(
          { error: 'Perubahan FeltCoins harus berupa angka bulat antara -100.000 sampai +100.000.' },
          400,
        );
      }
      const { data: targetProf, error: targetErr } = await supabase
        .from('profiles')
        .select('coins')
        .eq('user_id', userId)
        .maybeSingle();
      if (targetErr || !targetProf) {
        return jsonNoStore({ error: 'Pengguna tidak ditemukan.' }, 404);
      }
      updates.coins = Math.max(0, Number(targetProf.coins ?? 0) + delta);
    }

    if (typeof body.isBanned === 'boolean') {
      if (userId === guard.user.id && body.isBanned) {
        return jsonNoStore({ error: 'Tidak bisa membatasi (ban) akunmu sendiri.' }, 400);
      }
      updates.is_banned = body.isBanned;
      if (body.isBanned) {
        const reason =
          typeof body.bannedReason === 'string' && body.bannedReason.trim()
            ? body.bannedReason.trim().slice(0, 180)
            : null;
        updates.banned_reason = reason;
        updates.banned_at = new Date().toISOString();
      } else {
        updates.banned_reason = null;
        updates.banned_at = null;
      }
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
