import { resolvePurchasableItem } from '@/lib/cms/server';
import { fulfillPaidItem, getMidtransConfig, verifyMidtransSignature } from '@/lib/payments/midtrans';
import { jsonNoStore } from '@/lib/rooms/store';
import { getSupabaseServerClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

export async function POST(request: Request): Promise<Response> {
  try {
    const cfg = getMidtransConfig();
    if (!cfg.configured) {
      return jsonNoStore({ error: 'Webhook Midtrans belum aktif.' }, 503);
    }

    const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
    const orderId = String(body.order_id ?? '');
    const statusCode = String(body.status_code ?? '');
    const grossAmount = String(body.gross_amount ?? '');
    const signatureKey = String(body.signature_key ?? '');
    const txStatus = String(body.transaction_status ?? '');
    const fraudStatus = String(body.fraud_status ?? 'accept');

    if (
      !verifyMidtransSignature({
        orderId,
        statusCode,
        grossAmount,
        serverKey: cfg.serverKey,
        signatureKey,
      })
    ) {
      return jsonNoStore({ error: 'Tanda tangan notifikasi tidak valid.' }, 403);
    }

    const supabase = getSupabaseServerClient();
    if (!supabase) {
      return jsonNoStore({ error: 'Database belum tersedia.' }, 503);
    }

    const { data: order } = await supabase
      .from('orders')
      .select('order_id, user_id, item_id, status')
      .eq('order_id', orderId)
      .maybeSingle();

    if (!order) {
      return jsonNoStore({ error: 'Pesanan tidak ditemukan.' }, 404);
    }

    const isPaid =
      txStatus === 'settlement' || (txStatus === 'capture' && fraudStatus === 'accept');
    const isFailed = txStatus === 'deny' || txStatus === 'cancel';
    const isExpired = txStatus === 'expire';

    if (isPaid && order.status !== 'paid') {
      const item = await resolvePurchasableItem(String(order.item_id));
      await supabase
        .from('orders')
        .update({
          status: 'paid',
          paid_at: new Date().toISOString(),
          raw_notification: body,
        })
        .eq('order_id', orderId);
      if (item) {
        await fulfillPaidItem(String(order.user_id), item, 'qris');
      }
    } else if (isFailed || isExpired) {
      await supabase
        .from('orders')
        .update({
          status: isExpired ? 'expired' : 'failed',
          raw_notification: body,
        })
        .eq('order_id', orderId);
    }

    return jsonNoStore({ ok: true });
  } catch (err) {
    console.error('[POST /api/payments/webhook]', err);
    return jsonNoStore({ error: 'Gagal memproses notifikasi pembayaran.' }, 500);
  }
}
