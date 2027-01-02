import { getCmsShopItems, getCmsStickers, getSiteSettings } from '@/lib/cms/server';
import { getDeploymentCountry, isPaymentAvailable } from '@/lib/config/authFlags';
import { jsonNoStore } from '@/lib/rooms/store';

export const dynamic = 'force-dynamic';

export async function GET(): Promise<Response> {
  try {
    const [settings, stickers, shopItems] = await Promise.all([
      getSiteSettings(),
      getCmsStickers(false),
      getCmsShopItems(false),
    ]);
    const paymentAvailable = isPaymentAvailable();
    const country = getDeploymentCountry();
    return Response.json(
      {
        settings,
        stickers,
        shopItems,
        paymentEnabled: paymentAvailable,
        paymentAvailable,
        country,
      },
      {
        status: 200,
        headers: {
          'Cache-Control': 'public, max-age=10, s-maxage=30, stale-while-revalidate=60',
        },
      },
    );
  } catch (err) {
    console.error('[GET /api/config]', err);
    return jsonNoStore({ error: 'Gagal memuat konfigurasi website.' }, 500);
  }
}
