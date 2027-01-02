import {
  assertNotBanned,
  getAuthenticatedUser,
  getOrCreateProfile,
  getUserStats,
} from '@/lib/account/server';
import { jsonNoStore, validateNickname } from '@/lib/rooms/store';
import { sanitizeAvatarId, sanitizeFavoriteEmotes } from '@/lib/social/catalog';
import { getSupabaseServerClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

export async function GET(request: Request): Promise<Response> {
  try {
    const user = await getAuthenticatedUser(request);
    if (!user) {
      return jsonNoStore({ error: 'Silakan masuk ke akun terlebih dahulu.' }, 401);
    }

    const profile = await getOrCreateProfile(user);
    if (!profile) {
      return jsonNoStore({ error: 'Layanan akun belum aktif.' }, 503);
    }
    const banCheck = assertNotBanned(profile);
    if (!banCheck.ok) {
      return jsonNoStore({ error: banCheck.error, code: 'ACCOUNT_BANNED' }, banCheck.status);
    }
    const stats = await getUserStats(user.id, 'capsa-banting');
    return jsonNoStore({ profile, stats });
  } catch (err) {
    console.error('[GET /api/profile]', err);
    return jsonNoStore({ error: 'Gagal memuat profil akun.' }, 500);
  }
}

export async function PATCH(request: Request): Promise<Response> {
  try {
    const user = await getAuthenticatedUser(request);
    if (!user) {
      return jsonNoStore({ error: 'Silakan masuk ke akun terlebih dahulu.' }, 401);
    }
    const supabase = getSupabaseServerClient();
    if (!supabase) {
      return jsonNoStore({ error: 'Layanan akun belum aktif.' }, 503);
    }

    const current = await getOrCreateProfile(user);
    if (!current) {
      return jsonNoStore({ error: 'Profil tidak ditemukan.' }, 404);
    }
    const banCheck = assertNotBanned(current);
    if (!banCheck.ok) {
      return jsonNoStore({ error: banCheck.error, code: 'ACCOUNT_BANNED' }, banCheck.status);
    }

    const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
    let displayName = current.displayName;
    if (body.displayName !== undefined) {
      const check = validateNickname(body.displayName);
      if (!check.ok) {
        return jsonNoStore({ error: check.error }, 400);
      }
      displayName = check.nickname;
    }

    const avatarPreset =
      body.avatarPreset !== undefined
        ? sanitizeAvatarId(body.avatarPreset)
        : current.avatarPreset;

    // Allow explicitly clearing custom uploaded avatar back to preset (null)
    const avatarUrl = body.avatarUrl === null ? null : current.avatarUrl;

    let favoriteEmotes = current.favoriteEmotes;
    if (body.favoriteEmotes !== undefined) {
      if (!Array.isArray(body.favoriteEmotes)) {
        return jsonNoStore({ error: 'Daftar stiker favorit tidak valid.' }, 400);
      }
      favoriteEmotes = sanitizeFavoriteEmotes(body.favoriteEmotes);
    }

    const { error } = await supabase
      .from('profiles')
      .update({
        display_name: displayName,
        avatar_preset: avatarPreset,
        avatar_url: avatarUrl,
        favorite_emotes: favoriteEmotes,
        updated_at: new Date().toISOString(),
      })
      .eq('user_id', user.id);

    if (error) {
      console.error('[PATCH /api/profile]', error);
      return jsonNoStore({ error: 'Gagal memperbarui profil.' }, 500);
    }

    return jsonNoStore({
      profile: {
        ...current,
        displayName,
        avatarPreset,
        avatarUrl,
        favoriteEmotes,
      },
    });
  } catch (err) {
    console.error('[PATCH /api/profile]', err);
    return jsonNoStore({ error: 'Gagal memperbarui profil.' }, 500);
  }
}
