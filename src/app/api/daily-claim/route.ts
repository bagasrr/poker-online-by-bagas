import { assertNotBanned, getAuthenticatedUser, getOrCreateProfile } from '@/lib/account/server';
import { claimDailyQuest, computeDailyClaim } from '@/lib/economy/feltcoins';
import { jsonNoStore } from '@/lib/rooms/store';
import { getSupabaseServerClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

export async function POST(request: Request): Promise<Response> {
  try {
    const user = await getAuthenticatedUser(request);
    if (!user) {
      return jsonNoStore({ error: 'Silakan masuk dengan akun Google terlebih dahulu.' }, 401);
    }
    const supabase = getSupabaseServerClient();
    if (!supabase) {
      return jsonNoStore({ error: 'Layanan akun belum aktif.' }, 503);
    }

    const profile = await getOrCreateProfile(user);
    if (!profile) {
      return jsonNoStore({ error: 'Profil tidak ditemukan.' }, 404);
    }
    const banCheck = assertNotBanned(profile);
    if (!banCheck.ok) {
      return jsonNoStore({ error: banCheck.error }, banCheck.status);
    }

    const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
    const claimType = body.type === 'quest' ? 'quest' : 'daily';
    const now = Date.now();
    const nowIso = new Date(now).toISOString();

    if (claimType === 'quest') {
      const questId = typeof body.questId === 'string' ? body.questId.trim() : '';
      const result = claimDailyQuest(profile.dailyQuests, questId, now);
      if (!result.ok) {
        return jsonNoStore({ error: result.error }, 409);
      }

      const nextCoins = profile.coins + result.rewardCoins;
      const { error } = await supabase
        .from('profiles')
        .update({
          coins: nextCoins,
          daily_quests: result.next,
          updated_at: nowIso,
        })
        .eq('user_id', user.id);

      if (error) {
        console.error('[POST /api/daily-claim quest]', error);
        return jsonNoStore({ error: 'Gagal mengklaim hadiah misi harian.' }, 500);
      }

      return jsonNoStore({
        rewardCoins: result.rewardCoins,
        message: `Berhasil klaim +${result.rewardCoins} FeltCoins dari misi "${result.quest.title}"!`,
        profile: {
          ...profile,
          coins: nextCoins,
          dailyQuests: result.next,
        },
      });
    }

    // Daily login streak claim
    const claim = computeDailyClaim(profile.streakDays, profile.lastDailyClaimAt, now);
    if (!claim.canClaim) {
      return jsonNoStore(
        { error: 'Hadiah harian hari ini sudah kamu klaim. Kembali lagi besok ya!' },
        409,
      );
    }

    const nextCoins = profile.coins + claim.rewardCoins;
    const { error } = await supabase
      .from('profiles')
      .update({
        coins: nextCoins,
        streak_days: claim.nextStreak,
        last_daily_claim_at: nowIso,
        updated_at: nowIso,
      })
      .eq('user_id', user.id);

    if (error) {
      console.error('[POST /api/daily-claim daily]', error);
      return jsonNoStore({ error: 'Gagal mengklaim bonus harian.' }, 500);
    }

    return jsonNoStore({
      rewardCoins: claim.rewardCoins,
      streakDays: claim.nextStreak,
      message: `Bonus Hari ke-${claim.nextStreak} berhasil diklaim: +${claim.rewardCoins} FeltCoins!`,
      profile: {
        ...profile,
        coins: nextCoins,
        streakDays: claim.nextStreak,
        lastDailyClaimAt: nowIso,
      },
    });
  } catch (err) {
    console.error('[POST /api/daily-claim]', err);
    return jsonNoStore({ error: 'Tidak bisa memproses klaim hadiah saat ini.' }, 500);
  }
}
