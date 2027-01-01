import { createHash, timingSafeEqual } from 'node:crypto';
import type { ShopItem } from '@/lib/shop/catalog';
import { getSupabaseServerClient } from '@/lib/supabase/server';

export async function fulfillPaidItem(
  userId: string,
  item: ShopItem,
  acquiredVia: 'qris' | 'reward',
): Promise<void> {
  const supabase = getSupabaseServerClient();
  if (!supabase) return;
  const now = Date.now();
  const nowIso = new Date(now).toISOString();

  if (item.type === 'club_pass') {
    const days = item.clubPassDays ?? 30;
    const { data: prof } = await supabase
      .from('profiles')
      .select('club_pass_until')
      .eq('user_id', userId)
      .maybeSingle();

    const currentUntil =
      typeof prof?.club_pass_until === 'string' ? Date.parse(prof.club_pass_until) : 0;
    const baseMs = Number.isFinite(currentUntil) && currentUntil > now ? currentUntil : now;
    const nextUntilIso = new Date(baseMs + days * 24 * 60 * 60 * 1000).toISOString();

    await supabase
      .from('profiles')
      .update({
        club_pass_until: nextUntilIso,
        updated_at: nowIso,
      })
      .eq('user_id', userId);
    return;
  }

  await supabase.from('user_inventory').upsert(
    {
      user_id: userId,
      item_id: item.id,
      item_type: item.type,
      acquired_via: acquiredVia,
      acquired_at: nowIso,
    },
    { onConflict: 'user_id,item_id', ignoreDuplicates: true },
  );

  const patch: Record<string, unknown> = { updated_at: nowIso };
  if (item.themeId) patch.equipped_theme = item.themeId;
  if (item.bombFxId) patch.equipped_bomb_fx = item.bombFxId;
  if (item.themeId || item.bombFxId) {
    await supabase.from('profiles').update(patch).eq('user_id', userId);
  }
}

export interface MidtransConfig {
  configured: boolean;
  isProduction: boolean;
  serverKey: string;
}

export function getMidtransConfig(): MidtransConfig {
  const serverKey = process.env.MIDTRANS_SERVER_KEY?.trim() ?? '';
  const isProduction = process.env.MIDTRANS_IS_PRODUCTION?.trim().toLowerCase() === 'true';
  return {
    configured: serverKey.length > 0,
    isProduction,
    serverKey,
  };
}

/**
 * Verifies Midtrans webhook SHA-512 signature:
 * sha512(order_id + status_code + gross_amount + ServerKey)
 */
export function verifyMidtransSignature(params: {
  orderId: string;
  statusCode: string;
  grossAmount: string;
  serverKey: string;
  signatureKey: string;
}): boolean {
  if (!params.serverKey || !params.signatureKey) return false;
  const expected = createHash('sha512')
    .update(`${params.orderId}${params.statusCode}${params.grossAmount}${params.serverKey}`)
    .digest('hex');
  try {
    const a = Buffer.from(expected, 'utf8');
    const b = Buffer.from(params.signatureKey.trim().toLowerCase(), 'utf8');
    return a.length === b.length && timingSafeEqual(a, b);
  } catch {
    return false;
  }
}

export async function createMidtransSnapTransaction(params: {
  orderId: string;
  item: ShopItem;
  customerName: string;
  customerEmail: string | null;
}): Promise<
  | { ok: true; snapToken: string; redirectUrl: string }
  | { ok: false; error: string }
> {
  const cfg = getMidtransConfig();
  if (!cfg.configured) {
    return { ok: false, error: 'Midtrans belum dikonfigurasi.' };
  }

  const endpoint = cfg.isProduction
    ? 'https://app.midtrans.com/snap/v1/transactions'
    : 'https://app.sandbox.midtrans.com/snap/v1/transactions';

  const authHeader = `Basic ${Buffer.from(`${cfg.serverKey}:`).toString('base64')}`;

  const res = await fetch(endpoint, {
    method: 'POST',
    headers: {
      Authorization: authHeader,
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({
      transaction_details: {
        order_id: params.orderId,
        gross_amount: params.item.priceIdr,
      },
      item_details: [
        {
          id: params.item.id,
          price: params.item.priceIdr,
          quantity: 1,
          name: params.item.name.slice(0, 50),
        },
      ],
      customer_details: {
        first_name: params.customerName.slice(0, 40),
        ...(params.customerEmail ? { email: params.customerEmail } : {}),
      },
      enabled_payments: ['other_qris', 'gopay', 'shopeepay', 'dana'],
    }),
  });

  const data = (await res.json().catch(() => ({}))) as {
    token?: string;
    redirect_url?: string;
  };
  if (!res.ok || !data.token || !data.redirect_url) {
    return {
      ok: false,
      error: 'Gagal membuka pembayaran QRIS Midtrans. Silakan coba beberapa saat lagi.',
    };
  }
  return { ok: true, snapToken: data.token, redirectUrl: data.redirect_url };
}
