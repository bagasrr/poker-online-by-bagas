import { requireAdmin } from '@/lib/account/server';
import { buildPaginationMeta, parsePagination } from '@/lib/admin/pagination';
import { getCmsStickers, invalidateCmsCache } from '@/lib/cms/server';
import { jsonNoStore } from '@/lib/rooms/store';
import { getSupabaseServerClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

function sanitizeSlug(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);
}

export async function GET(request: Request): Promise<Response> {
  const guard = await requireAdmin(request);
  if (!guard.ok) return jsonNoStore({ error: guard.error }, guard.status);

  const { searchParams } = new URL(request.url);
  const { page, pageSize, from, to } = parsePagination(searchParams, { defaultPageSize: 10 });
  const q = searchParams.get('q')?.trim().toLowerCase() ?? '';
  const statusFilter = searchParams.get('status') ?? 'all';

  const all = await getCmsStickers(true);
  const filtered = all.filter((item) => {
    if (statusFilter === 'active' && !item.isActive) return false;
    if (statusFilter === 'inactive' && item.isActive) return false;
    if (q && !item.label.toLowerCase().includes(q) && !item.id.toLowerCase().includes(q)) {
      return false;
    }
    return true;
  });

  const stickers = filtered.slice(from, to + 1);
  return jsonNoStore({
    stickers,
    pagination: buildPaginationMeta(page, pageSize, filtered.length),
  });
}

export async function POST(request: Request): Promise<Response> {
  try {
    const guard = await requireAdmin(request);
    if (!guard.ok) return jsonNoStore({ error: guard.error }, guard.status);
    const supabase = getSupabaseServerClient();
    if (!supabase) return jsonNoStore({ error: 'Database belum aktif.' }, 503);

    const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
    const label = typeof body.label === 'string' ? body.label.trim().slice(0, 32) : '';
    if (label.length < 2) {
      return jsonNoStore({ error: 'Nama stiker minimal 2 karakter.' }, 400);
    }
    const rawId = typeof body.id === 'string' && body.id.trim() ? body.id : label;
    const id = sanitizeSlug(rawId) || `sticker-${Date.now().toString(36)}`;
    const emoji = typeof body.emoji === 'string' && body.emoji.trim() ? body.emoji.trim().slice(0, 8) : '✨';
    const imageUrl =
      typeof body.imageUrl === 'string' && body.imageUrl.trim().startsWith('https://')
        ? body.imageUrl.trim()
        : null;
    const tone =
      typeof body.tone === 'string' && body.tone.trim()
        ? body.tone.trim().slice(0, 120)
        : 'bg-amber-400 text-[#1b0e02] border-amber-200';
    const isPremium = Boolean(body.isPremium);
    const priceCoins = Math.max(0, Math.floor(Number(body.priceCoins ?? 0)));
    const priceIdr = Math.max(0, Math.floor(Number(body.priceIdr ?? 0)));
    const isActive = body.isActive !== false;
    const sortOrder = Math.floor(Number(body.sortOrder ?? 110));

    const { error } = await supabase.from('cms_stickers').insert({
      id,
      label,
      emoji,
      image_url: imageUrl,
      tone,
      is_premium: isPremium,
      price_coins: priceCoins,
      price_idr: priceIdr,
      is_active: isActive,
      sort_order: sortOrder,
    });

    if (error) {
      if (error.code === '23505') {
        return jsonNoStore({ error: `Stiker dengan kode "${id}" sudah ada.` }, 409);
      }
      console.error('[POST /api/admin/stickers]', error);
      return jsonNoStore({ error: 'Gagal menambahkan stiker baru.' }, 500);
    }

    invalidateCmsCache();
    const stickers = await getCmsStickers(true);
    return jsonNoStore({ message: `Stiker "${label}" berhasil ditambahkan.`, stickers }, 201);
  } catch (err) {
    console.error('[POST /api/admin/stickers]', err);
    return jsonNoStore({ error: 'Gagal menambahkan stiker baru.' }, 500);
  }
}

export async function PATCH(request: Request): Promise<Response> {
  try {
    const guard = await requireAdmin(request);
    if (!guard.ok) return jsonNoStore({ error: guard.error }, guard.status);
    const supabase = getSupabaseServerClient();
    if (!supabase) return jsonNoStore({ error: 'Database belum aktif.' }, 503);

    const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
    const id = typeof body.id === 'string' ? body.id.trim() : '';
    if (!id) return jsonNoStore({ error: 'ID stiker wajib diisi.' }, 400);

    const updates: Record<string, unknown> = {};
    if (typeof body.label === 'string' && body.label.trim().length >= 2) {
      updates.label = body.label.trim().slice(0, 32);
    }
    if (typeof body.emoji === 'string' && body.emoji.trim()) {
      updates.emoji = body.emoji.trim().slice(0, 8);
    }
    if (body.imageUrl === null) updates.image_url = null;
    else if (typeof body.imageUrl === 'string' && body.imageUrl.trim().startsWith('https://')) {
      updates.image_url = body.imageUrl.trim();
    }
    if (typeof body.tone === 'string' && body.tone.trim()) {
      updates.tone = body.tone.trim().slice(0, 120);
    }
    if (body.sortOrder !== undefined && Number.isFinite(Number(body.sortOrder))) {
      updates.sort_order = Math.floor(Number(body.sortOrder));
    }
    if (typeof body.isPremium === 'boolean') updates.is_premium = body.isPremium;
    if (typeof body.isActive === 'boolean') updates.is_active = body.isActive;
    if (body.priceCoins !== undefined) {
      updates.price_coins = Math.max(0, Math.floor(Number(body.priceCoins) || 0));
    }
    if (body.priceIdr !== undefined) {
      updates.price_idr = Math.max(0, Math.floor(Number(body.priceIdr) || 0));
    }

    if (Object.keys(updates).length === 0) {
      return jsonNoStore({ error: 'Tidak ada perubahan yang dikirim.' }, 400);
    }

    const { error } = await supabase.from('cms_stickers').update(updates).eq('id', id);
    if (error) {
      console.error('[PATCH /api/admin/stickers]', error);
      return jsonNoStore({ error: 'Gagal memperbarui stiker.' }, 500);
    }

    invalidateCmsCache();
    const stickers = await getCmsStickers(true);
    return jsonNoStore({ message: 'Stiker berhasil diperbarui.', stickers });
  } catch (err) {
    console.error('[PATCH /api/admin/stickers]', err);
    return jsonNoStore({ error: 'Gagal memperbarui stiker.' }, 500);
  }
}

export async function DELETE(request: Request): Promise<Response> {
  try {
    const guard = await requireAdmin(request);
    if (!guard.ok) return jsonNoStore({ error: guard.error }, guard.status);
    const supabase = getSupabaseServerClient();
    if (!supabase) return jsonNoStore({ error: 'Database belum aktif.' }, 503);

    const id = new URL(request.url).searchParams.get('id')?.trim() ?? '';
    if (!id) return jsonNoStore({ error: 'ID stiker wajib diisi.' }, 400);

    const { error } = await supabase.from('cms_stickers').delete().eq('id', id);
    if (error) {
      console.error('[DELETE /api/admin/stickers]', error);
      return jsonNoStore({ error: 'Gagal menghapus stiker.' }, 500);
    }

    invalidateCmsCache();
    const stickers = await getCmsStickers(true);
    return jsonNoStore({ message: 'Stiker berhasil dihapus.', stickers });
  } catch (err) {
    console.error('[DELETE /api/admin/stickers]', err);
    return jsonNoStore({ error: 'Gagal menghapus stiker.' }, 500);
  }
}
