import { requireAdmin } from '@/lib/account/server';
import { getSiteSettings, invalidateCmsCache } from '@/lib/cms/server';
import type { GameType } from '@/lib/games/capsa-banting/types';
import { jsonNoStore } from '@/lib/rooms/store';
import { getSupabaseServerClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

export async function GET(request: Request): Promise<Response> {
  const guard = await requireAdmin(request);
  if (!guard.ok) return jsonNoStore({ error: guard.error }, guard.status);
  const settings = await getSiteSettings();
  return jsonNoStore({ settings });
}

export async function PATCH(request: Request): Promise<Response> {
  try {
    const guard = await requireAdmin(request);
    if (!guard.ok) return jsonNoStore({ error: guard.error }, guard.status);
    const supabase = getSupabaseServerClient();
    if (!supabase) return jsonNoStore({ error: 'Database belum aktif.' }, 503);

    const current = await getSiteSettings();
    const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;

    const heroTitle =
      typeof body.heroTitle === 'string' && body.heroTitle.trim().length >= 2
        ? body.heroTitle.trim().slice(0, 80)
        : current.heroTitle;
    const heroSubtitle =
      typeof body.heroSubtitle === 'string' && body.heroSubtitle.trim().length >= 2
        ? body.heroSubtitle.trim().slice(0, 220)
        : current.heroSubtitle;
    const announcementText =
      typeof body.announcementText === 'string'
        ? body.announcementText.trim().slice(0, 220)
        : current.announcementText;
    const announcementEnabled =
      typeof body.announcementEnabled === 'boolean'
        ? body.announcementEnabled
        : current.announcementEnabled;
    const maintenanceMode =
      typeof body.maintenanceMode === 'boolean'
        ? body.maintenanceMode
        : current.maintenanceMode;
    const spectateEnabled =
      typeof body.spectateEnabled === 'boolean'
        ? body.spectateEnabled
        : current.spectateEnabled;
    const liveChatEnabled =
      typeof body.liveChatEnabled === 'boolean'
        ? body.liveChatEnabled
        : current.liveChatEnabled;
    const cardRecommendationEnabled =
      typeof body.cardRecommendationEnabled === 'boolean'
        ? body.cardRecommendationEnabled
        : current.cardRecommendationEnabled;

    const rawGames =
      body.enabledGames && typeof body.enabledGames === 'object'
        ? (body.enabledGames as Record<string, unknown>)
        : {};
    const enabledGames: Record<GameType, boolean> = {
      'capsa-banting':
        typeof rawGames['capsa-banting'] === 'boolean'
          ? rawGames['capsa-banting']
          : current.enabledGames['capsa-banting'],
      'domino-gaple':
        typeof rawGames['domino-gaple'] === 'boolean'
          ? rawGames['domino-gaple']
          : current.enabledGames['domino-gaple'],
    };

    const nowIso = new Date().toISOString();
    const { error } = await supabase.from('site_settings').upsert({
      id: 'default',
      hero_title: heroTitle,
      hero_subtitle: heroSubtitle,
      announcement_text: announcementText,
      announcement_enabled: announcementEnabled,
      maintenance_mode: maintenanceMode,
      spectate_enabled: spectateEnabled,
      live_chat_enabled: liveChatEnabled,
      card_recommendation_enabled: cardRecommendationEnabled,
      enabled_games: enabledGames,
      updated_at: nowIso,
    });

    if (error) {
      console.error('[PATCH /api/admin/settings]', error);
      return jsonNoStore({ error: 'Gagal menyimpan pengaturan website.' }, 500);
    }

    invalidateCmsCache();
    return jsonNoStore({
      message: 'Pengaturan website berhasil diperbarui.',
      settings: {
        heroTitle,
        heroSubtitle,
        announcementText,
        announcementEnabled,
        maintenanceMode,
        spectateEnabled,
        liveChatEnabled,
        cardRecommendationEnabled,
        enabledGames,
        updatedAt: nowIso,
      },
    });
  } catch (err) {
    console.error('[PATCH /api/admin/settings]', err);
    return jsonNoStore({ error: 'Gagal menyimpan pengaturan website.' }, 500);
  }
}
