import { getCmsShopItems, getCmsStickers, getSiteSettings } from '@/lib/cms/server';
import { jsonNoStore } from '@/lib/rooms/store';

export const dynamic = 'force-dynamic';

export async function GET(): Promise<Response> {
  try {
    const [settings, stickers, shopItems] = await Promise.all([
      getSiteSettings(),
      getCmsStickers(false),
      getCmsShopItems(false),
    ]);
    return jsonNoStore({ settings, stickers, shopItems });
  } catch (err) {
    console.error('[GET /api/config]', err);
    return jsonNoStore({ error: 'Gagal memuat konfigurasi website.' }, 500);
  }
}
