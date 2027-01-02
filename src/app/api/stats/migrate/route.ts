import {
  assertNotBanned,
  getAuthenticatedUser,
  getOrCreateProfile,
  getUserStats,
  sanitizeLocalMigrationPayload,
} from '@/lib/account/server';
import { jsonNoStore } from '@/lib/rooms/store';
import { getSupabaseServerClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

export async function POST(request: Request): Promise<Response> {
  try {
    const user = await getAuthenticatedUser(request);
    if (!user) {
      return jsonNoStore({ error: 'Silakan masuk ke akun terlebih dahulu.' }, 401);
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
    if (profile.migratedLocalStats) {
      const stats = await getUserStats(user.id, 'capsa-banting');
      return jsonNoStore({
        migrated: false,
        message: 'Statistik perangkat sudah pernah digabungkan ke akunmu.',
        profile,
        stats,
      });
    }

    const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
    const clean = sanitizeLocalMigrationPayload(body);
    if (!clean) {
      return jsonNoStore({ error: 'Tidak ada statistik perangkat yang valid untuk dipindahkan.' }, 400);
    }

    const existing = await getUserStats(user.id, 'capsa-banting');
    const mergedPlayed = existing.gamesPlayed + clean.gamesPlayed;
    const mergedWon = existing.gamesWon + clean.gamesWon;
    const mergedBestStreak = Math.max(existing.bestStreak, clean.bestStreak);
    const mergedCurrentStreak = existing.gamesPlayed > 0 ? existing.currentStreak : clean.currentStreak;

    const nowIso = new Date().toISOString();
    const { error: upsertErr } = await supabase.from('player_stats').upsert(
      {
        user_id: user.id,
        game_type: 'capsa-banting',
        games_played: mergedPlayed,
        games_won: mergedWon,
        current_streak: mergedCurrentStreak,
        best_streak: mergedBestStreak,
        updated_at: nowIso,
      },
      { onConflict: 'user_id,game_type' },
    );

    if (upsertErr) {
      console.error('[POST /api/stats/migrate] upsert error:', upsertErr);
      return jsonNoStore({ error: 'Gagal memindahkan statistik ke akun.' }, 500);
    }

    await supabase
      .from('profiles')
      .update({ migrated_local_stats: true, updated_at: nowIso })
      .eq('user_id', user.id);

    const stats = await getUserStats(user.id, 'capsa-banting');
    return jsonNoStore({
      migrated: true,
      message: 'Statistik dari perangkat ini berhasil digabungkan ke akunmu!',
      profile: { ...profile, migratedLocalStats: true },
      stats,
    });
  } catch (err) {
    console.error('[POST /api/stats/migrate]', err);
    return jsonNoStore({ error: 'Gagal memindahkan statistik ke akun.' }, 500);
  }
}
