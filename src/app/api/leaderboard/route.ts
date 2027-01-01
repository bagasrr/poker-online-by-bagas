import { getLeaderboard } from '@/lib/account/server';
import { jsonNoStore } from '@/lib/rooms/store';

export const dynamic = 'force-dynamic';

export async function GET(): Promise<Response> {
  try {
    const entries = await getLeaderboard(20);
    return jsonNoStore({ entries });
  } catch (err) {
    console.error('[GET /api/leaderboard]', err);
    return jsonNoStore({ error: 'Gagal memuat papan peringkat.' }, 500);
  }
}
