import { assertNotBanned, getAuthenticatedUser, getOrCreateProfile } from '@/lib/account/server';
import { getCmsShopItems, resolvePurchasableItem } from '@/lib/cms/server';
import { isPaymentAvailable } from '@/lib/config/authFlags';
import { jsonNoStore } from '@/lib/rooms/store';
import {
  canEquipBombFx,
  canEquipTheme,
  sanitizeBombFx,
  sanitizeTableTheme,
} from '@/lib/shop/catalog';
import { getSupabaseServerClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

export async function GET(request: Request): Promise<Response> {
  try {
    const user = await getAuthenticatedUser(request);
    const [catalog, profile] = await Promise.all([
      getCmsShopItems(false),
      user ? getOrCreateProfile(user).catch(() => null) : Promise.resolve(null),
    ]);
    const paymentAvailable = isPaymentAvailable();
    return jsonNoStore({
      catalog,
      profile,
      paymentEnabled: paymentAvailable,
      paymentAvailable,
    });
  } catch (err) {
    console.error('[GET /api/shop]', err);
    return jsonNoStore({ error: 'Gagal memuat katalog toko.' }, 500);
  }
}

export async function POST(request: Request): Promise<Response> {
  try {
    const user = await getAuthenticatedUser(request);
    if (!user) {
      return jsonNoStore({ error: 'Silakan masuk dengan akun Google terlebih dahulu.' }, 401);
    }
    const supabase = getSupabaseServerClient();
    if (!supabase) {
      return jsonNoStore({ error: 'Layanan toko belum aktif.' }, 503);
    }

    const profile = await getOrCreateProfile(user);
    if (!profile) {
      return jsonNoStore({ error: 'Profil akun tidak ditemukan.' }, 404);
    }
    const banCheck = assertNotBanned(profile);
    if (!banCheck.ok) {
      return jsonNoStore({ error: banCheck.error }, banCheck.status);
    }

    const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
    const action = body.action;
    const nowIso = new Date().toISOString();

    if (action === 'equip') {
      const updates: Record<string, unknown> = { updated_at: nowIso };
      let nextTheme = profile.equippedTheme;
      let nextBombFx = profile.equippedBombFx;

      if (body.themeId !== undefined) {
        const catalog = await getCmsShopItems(false);
        const requestedTheme = sanitizeTableTheme(body.themeId);
        if (!canEquipTheme(requestedTheme, profile.inventory, profile.isVip, catalog)) {
          return jsonNoStore(
            { error: 'Kamu belum memiliki tema meja ini. Beli dulu dengan FeltCoins atau aktifkan Club Pass.' },
            403,
          );
        }
        nextTheme = requestedTheme;
        updates.equipped_theme = requestedTheme;
      }

      if (body.bombFxId !== undefined) {
        const requestedFx = sanitizeBombFx(body.bombFxId);
        if (!canEquipBombFx(requestedFx, profile.inventory, profile.isVip)) {
          return jsonNoStore(
            { error: 'Kamu belum memiliki efek Bomb ini. Beli dulu di Toko.' },
            403,
          );
        }
        nextBombFx = requestedFx;
        updates.equipped_bomb_fx = requestedFx;
      }

      const { error } = await supabase
        .from('profiles')
        .update(updates)
        .eq('user_id', user.id);

      if (error) {
        console.error('[POST /api/shop equip]', error);
        return jsonNoStore({ error: 'Gagal memasang item pilihanmu.' }, 500);
      }

      return jsonNoStore({
        message: 'Tampilan berhasil dipasang!',
        profile: {
          ...profile,
          equippedTheme: nextTheme,
          equippedBombFx: nextBombFx,
        },
      });
    }

    if (action === 'buy-coins') {
      if (!isPaymentAvailable()) {
        return jsonNoStore(
          { error: 'Maaf Pembayaran Belum Tersedia', code: 'PAYMENT_DISABLED' },
          503,
        );
      }
      const itemId = typeof body.itemId === 'string' ? body.itemId.trim() : '';
      const item = await resolvePurchasableItem(itemId);
      if (!item || item.priceCoins === null || item.priceCoins === 0) {
        return jsonNoStore(
          { error: 'Item ini tidak dapat dibeli dengan FeltCoins.' },
          400,
        );
      }
      if (profile.inventory.includes(item.id)) {
        return jsonNoStore({ error: 'Item ini sudah kamu miliki.' }, 409);
      }
      if (profile.coins < item.priceCoins) {
        return jsonNoStore(
          {
            error: `Saldo FeltCoins belum cukup (butuh ${item.priceCoins.toLocaleString('id-ID')} koin). Main lebih banyak atau klaim bonus harian!`,
          },
          409,
        );
      }

      const nextCoins = profile.coins - item.priceCoins;
      const { error: invErr } = await supabase.from('user_inventory').insert({
        user_id: user.id,
        item_id: item.id,
        item_type: item.type,
        acquired_via: 'coins',
        acquired_at: nowIso,
      });

      if (invErr) {
        console.error('[POST /api/shop inventory]', invErr);
        return jsonNoStore({ error: 'Gagal menyimpan item ke koleksimu.' }, 500);
      }

      const profileUpdates: Record<string, unknown> = {
        coins: nextCoins,
        updated_at: nowIso,
      };
      let nextTheme = profile.equippedTheme;
      let nextBombFx = profile.equippedBombFx;
      if (item.themeId) {
        profileUpdates.equipped_theme = item.themeId;
        nextTheme = item.themeId;
      }
      if (item.bombFxId) {
        profileUpdates.equipped_bomb_fx = item.bombFxId;
        nextBombFx = item.bombFxId;
      }

      await supabase.from('profiles').update(profileUpdates).eq('user_id', user.id);

      return jsonNoStore({
        message: `${item.name} berhasil dibuka dan langsung terpasang!`,
        profile: {
          ...profile,
          coins: nextCoins,
          equippedTheme: nextTheme,
          equippedBombFx: nextBombFx,
          inventory: [...profile.inventory, item.id],
        },
      });
    }

    return jsonNoStore({ error: 'Aksi toko tidak dikenali.' }, 400);
  } catch (err) {
    console.error('[POST /api/shop]', err);
    return jsonNoStore({ error: 'Terjadi gangguan saat memproses permintaan toko.' }, 500);
  }
}
