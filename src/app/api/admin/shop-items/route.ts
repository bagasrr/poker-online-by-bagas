import { requireAdmin } from '@/lib/account/server';
import { getCmsShopItems } from '@/lib/cms/server';
import { jsonNoStore } from '@/lib/rooms/store';
import { getSupabaseServerClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

const VALID_TYPES = new Set(['theme', 'sticker_pack', 'bomb_fx', 'club_pass']);

function sanitizeSlug(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
}

export async function GET(request: Request): Promise<Response> {
  const guard = await requireAdmin(request);
  if (!guard.ok) return jsonNoStore({ error: guard.error }, guard.status);
  const items = await getCmsShopItems(true);
  return jsonNoStore({ items });
}

export async function POST(request: Request): Promise<Response> {
  try {
    const guard = await requireAdmin(request);
    if (!guard.ok) return jsonNoStore({ error: guard.error }, guard.status);
    const supabase = getSupabaseServerClient();
    if (!supabase) return jsonNoStore({ error: 'Database belum aktif.' }, 503);

    const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
    const name = typeof body.name === 'string' ? body.name.trim().slice(0, 60) : '';
    const type = typeof body.type === 'string' && VALID_TYPES.has(body.type) ? body.type : 'theme';
    const priceIdr = Math.max(1000, Math.floor(Number(body.priceIdr ?? 15000)));
    const priceCoins =
      body.priceCoins === null || body.priceCoins === '' || body.priceCoins === undefined
        ? null
        : Math.max(0, Math.floor(Number(body.priceCoins)));

    if (name.length < 3) {
      return jsonNoStore({ error: 'Nama template/produk minimal 3 karakter.' }, 400);
    }

    const id =
      sanitizeSlug(typeof body.id === 'string' && body.id.trim() ? body.id : name) ||
      `item-${Date.now().toString(36)}`;

    const { error } = await supabase.from('cms_shop_items').insert({
      id,
      type,
      name,
      tagline: typeof body.tagline === 'string' ? body.tagline.trim().slice(0, 90) : '',
      description: typeof body.description === 'string' ? body.description.trim().slice(0, 240) : '',
      price_coins: priceCoins,
      price_idr: priceIdr,
      badge: typeof body.badge === 'string' ? body.badge.trim().slice(0, 24) : '✨ BARU',
      preview_gradient:
        typeof body.previewGradient === 'string' && body.previewGradient.trim()
          ? body.previewGradient.trim().slice(0, 120)
          : 'from-emerald-900 via-emerald-950 to-black',
      theme_id: typeof body.themeId === 'string' && body.themeId.trim() ? body.themeId.trim() : null,
      bomb_fx_id: typeof body.bombFxId === 'string' && body.bombFxId.trim() ? body.bombFxId.trim() : null,
      club_pass_days: body.clubPassDays ? Math.max(1, Math.floor(Number(body.clubPassDays))) : null,
      is_active: body.isActive !== false,
      sort_order: Math.floor(Number(body.sortOrder ?? 100)),
      updated_at: new Date().toISOString(),
    });

    if (error) {
      if (error.code === '23505') {
        return jsonNoStore({ error: `Item dengan kode "${id}" sudah ada.` }, 409);
      }
      console.error('[POST /api/admin/shop-items]', error);
      return jsonNoStore({ error: 'Gagal menambahkan item toko.' }, 500);
    }

    const items = await getCmsShopItems(true);
    return jsonNoStore({ message: `"${name}" berhasil ditambahkan ke Toko!`, items }, 201);
  } catch (err) {
    console.error('[POST /api/admin/shop-items]', err);
    return jsonNoStore({ error: 'Gagal menambahkan item toko.' }, 500);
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
    if (!id) return jsonNoStore({ error: 'ID item wajib diisi.' }, 400);

    const updates: Record<string, unknown> = { updated_at: new Date().toISOString() };
    if (typeof body.name === 'string' && body.name.trim().length >= 3) {
      updates.name = body.name.trim().slice(0, 60);
    }
    if (typeof body.tagline === 'string') updates.tagline = body.tagline.trim().slice(0, 90);
    if (typeof body.description === 'string') updates.description = body.description.trim().slice(0, 240);
    if (typeof body.badge === 'string') updates.badge = body.badge.trim().slice(0, 24);
    if (body.priceCoins === null) updates.price_coins = null;
    else if (body.priceCoins !== undefined) {
      updates.price_coins = Math.max(0, Math.floor(Number(body.priceCoins) || 0));
    }
    if (body.priceIdr !== undefined) {
      updates.price_idr = Math.max(1000, Math.floor(Number(body.priceIdr) || 1000));
    }
    if (typeof body.isActive === 'boolean') updates.is_active = body.isActive;

    const { error } = await supabase.from('cms_shop_items').update(updates).eq('id', id);
    if (error) {
      console.error('[PATCH /api/admin/shop-items]', error);
      return jsonNoStore({ error: 'Gagal memperbarui item toko.' }, 500);
    }

    const items = await getCmsShopItems(true);
    return jsonNoStore({ message: 'Item toko berhasil diperbarui!', items });
  } catch (err) {
    console.error('[PATCH /api/admin/shop-items]', err);
    return jsonNoStore({ error: 'Gagal memperbarui item toko.' }, 500);
  }
}

export async function DELETE(request: Request): Promise<Response> {
  try {
    const guard = await requireAdmin(request);
    if (!guard.ok) return jsonNoStore({ error: guard.error }, guard.status);
    const supabase = getSupabaseServerClient();
    if (!supabase) return jsonNoStore({ error: 'Database belum aktif.' }, 503);

    const id = new URL(request.url).searchParams.get('id')?.trim() ?? '';
    if (!id) return jsonNoStore({ error: 'ID item wajib diisi.' }, 400);

    const { error } = await supabase.from('cms_shop_items').delete().eq('id', id);
    if (error) {
      console.error('[DELETE /api/admin/shop-items]', error);
      return jsonNoStore({ error: 'Gagal menghapus item toko.' }, 500);
    }

    const items = await getCmsShopItems(true);
    return jsonNoStore({ message: 'Item toko berhasil dihapus.', items });
  } catch (err) {
    console.error('[DELETE /api/admin/shop-items]', err);
    return jsonNoStore({ error: 'Gagal menghapus item toko.' }, 500);
  }
}
