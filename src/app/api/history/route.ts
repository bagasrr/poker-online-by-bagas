import { getAuthenticatedUser, getUserMatchHistory } from '@/lib/account/server';
import { jsonNoStore } from '@/lib/rooms/store';

export const dynamic = 'force-dynamic';

export async function GET(request: Request): Promise<Response> {
  try {
    const user = await getAuthenticatedUser(request);
    if (!user) {
      return jsonNoStore({ error: 'Silakan masuk dengan akun Google terlebih dahulu.' }, 401);
    }
    const entries = await getUserMatchHistory(user.id, 30);
    return jsonNoStore({ entries });
  } catch (err) {
    console.error('[GET /api/history]', err);
    return jsonNoStore({ error: 'Gagal memuat riwayat pertandingan.' }, 500);
  }
}
