import {
  assertNotBanned,
  getAuthenticatedUser,
  getOrCreateProfile,
} from '@/lib/account/server';
import { evaluateAdRefill } from '@/lib/economy/feltcoins';
import { jsonNoStore } from '@/lib/rooms/store';
import { getSupabaseServerClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

export async function POST(request: Request): Promise<Response> {
  try {
    const user = await getAuthenticatedUser(request);
    if (!user) {
      return jsonNoStore(
        { error: 'Silakan masuk dengan akun Google terlebih dahulu untuk mengisi FeltCoins gratis.' },
        401,
      );
    }
    const supabase = getSupabaseServerClient();
    if (!supabase) {
      return jsonNoStore({ error: 'Layanan isi ulang koin belum aktif di lingkungan ini.' }, 503);
    }

    const profile = await getOrCreateProfile(user);
    if (!profile) {
      return jsonNoStore({ error: 'Profil akun tidak ditemukan.' }, 404);
    }

    const banCheck = assertNotBanned(profile);
    if (!banCheck.ok) {
      return jsonNoStore({ error: banCheck.error }, banCheck.status);
    }

    const now = Date.now();
    const result = evaluateAdRefill(profile.adRefills, now);
    if (!result.ok) {
      return jsonNoStore(
        { error: result.error, remainingToday: result.remainingToday },
        429,
      );
    }

    const nextCoins = profile.coins + result.rewardCoins;
    const { error } = await supabase
      .from('profiles')
      .update({
        coins: nextCoins,
        ad_refills: result.next,
        updated_at: new Date(now).toISOString(),
      })
      .eq('user_id', user.id);

    if (error) {
      console.error('[POST /api/rewards/ad-refill]', error);
      return jsonNoStore({ error: 'Gagal menambahkan FeltCoins ke akunmu.' }, 500);
    }

    return jsonNoStore({
      rewardCoins: result.rewardCoins,
      remainingToday: result.remainingToday,
      message: `Selamat! +${result.rewardCoins} FeltCoins berhasil masuk ke saldomu.`,
      profile: {
        ...profile,
        coins: nextCoins,
        adRefills: result.next,
      },
    });
  } catch (err) {
    console.error('[POST /api/rewards/ad-refill]', err);
    return jsonNoStore({ error: 'Terjadi gangguan saat memproses hadiah iklan.' }, 500);
  }
}
