import { randomBytes } from 'node:crypto';
import { assertNotBanned, getAuthenticatedUser, getOrCreateProfile } from '@/lib/account/server';
import { resolvePurchasableItem } from '@/lib/cms/server';
import { isPaymentAvailable } from '@/lib/config/authFlags';
import {
  createMidtransSnapTransaction,
  fulfillPaidItem,
  getMidtransConfig,
} from '@/lib/payments/midtrans';
import { jsonNoStore } from '@/lib/rooms/store';
import { getSupabaseServerClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

export async function POST(request: Request): Promise<Response> {
  try {
    const user = await getAuthenticatedUser(request);
    if (!user) {
      return jsonNoStore({ error: 'Silakan masuk dengan akun Google terlebih dahulu.' }, 401);
    }
    if (!isPaymentAvailable()) {
      return jsonNoStore(
        { error: 'Maaf Pembayaran Belum Tersedia', code: 'PAYMENT_DISABLED' },
        503,
      );
    }
    const supabase = getSupabaseServerClient();
    if (!supabase) {
      return jsonNoStore({ error: 'Layanan pembayaran belum aktif.' }, 503);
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
    const itemId = typeof body.itemId === 'string' ? body.itemId.trim() : '';
    const item = await resolvePurchasableItem(itemId);
    if (!item) {
      return jsonNoStore({ error: 'Produk yang dipilih tidak ditemukan.' }, 404);
    }
    if (item.type !== 'club_pass' && profile.inventory.includes(item.id)) {
      return jsonNoStore({ error: 'Kamu sudah memiliki item ini.' }, 409);
    }

    const orderId = `FC-${Date.now().toString(36).toUpperCase()}-${randomBytes(3).toString('hex').toUpperCase()}`;
    const midtransCfg = getMidtransConfig();

    // Sandbox Demo Mode until MIDTRANS_SERVER_KEY is configured in Vercel env
    if (!midtransCfg.configured) {
      if (body.simulateSandboxConfirm === true) {
        const nowIso = new Date().toISOString();
        await supabase.from('orders').insert({
          order_id: orderId,
          user_id: user.id,
          item_id: item.id,
          amount_idr: item.priceIdr,
          status: 'sandbox_paid',
          provider: 'midtrans',
          paid_at: nowIso,
        });
        await fulfillPaidItem(user.id, item, 'qris');
        const updatedProfile = await getOrCreateProfile(user);
        return jsonNoStore({
          mode: 'sandbox',
          status: 'sandbox_paid',
          orderId,
          message: `[Mode Sandbox] ${item.name} berhasil diaktifkan untuk uji coba!`,
          profile: updatedProfile,
        });
      }

      return jsonNoStore({
        mode: 'sandbox',
        status: 'pending',
        orderId,
        amountIdr: item.priceIdr,
        itemName: item.name,
        message:
          'Pembayaran QRIS Midtrans sedang dalam Mode Sandbox Demo. Kamu bisa klik tombol simulasi untuk mencoba aktivasi item sekarang.',
      });
    }

    // Live / Midtrans Sandbox Snap API
    const snap = await createMidtransSnapTransaction({
      orderId,
      item,
      customerName: profile.displayName,
      customerEmail: user.email,
    });
    if (!snap.ok) {
      return jsonNoStore({ error: snap.error }, 502);
    }

    await supabase.from('orders').insert({
      order_id: orderId,
      user_id: user.id,
      item_id: item.id,
      amount_idr: item.priceIdr,
      status: 'pending',
      provider: 'midtrans',
      snap_token: snap.snapToken,
      redirect_url: snap.redirectUrl,
    });

    return jsonNoStore({
      mode: 'midtrans',
      status: 'pending',
      orderId,
      snapToken: snap.snapToken,
      redirectUrl: snap.redirectUrl,
    });
  } catch (err) {
    console.error('[POST /api/payments/checkout]', err);
    return jsonNoStore({ error: 'Gagal membuat transaksi pembayaran QRIS.' }, 500);
  }
}
