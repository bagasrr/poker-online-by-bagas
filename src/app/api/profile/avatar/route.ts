import { getAuthenticatedUser, getOrCreateProfile } from '@/lib/account/server';
import { jsonNoStore } from '@/lib/rooms/store';
import { getSupabaseServerClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

const MAX_BYTES = 2 * 1024 * 1024; // 2 MB
const MIME_TO_EXT: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};

export async function POST(request: Request): Promise<Response> {
  try {
    const user = await getAuthenticatedUser(request);
    if (!user) {
      return jsonNoStore({ error: 'Silakan masuk ke akun terlebih dahulu.' }, 401);
    }
    const supabase = getSupabaseServerClient();
    if (!supabase) {
      return jsonNoStore({ error: 'Layanan penyimpanan foto belum aktif.' }, 503);
    }

    const current = await getOrCreateProfile(user);
    if (!current) {
      return jsonNoStore({ error: 'Profil tidak ditemukan.' }, 404);
    }

    const formData = await request.formData().catch(() => null);
    const file = formData?.get('file');
    if (!(file instanceof File)) {
      return jsonNoStore({ error: 'Pilih file gambar terlebih dahulu.' }, 400);
    }

    const ext = MIME_TO_EXT[file.type];
    if (!ext) {
      return jsonNoStore({ error: 'Format gambar harus JPG, PNG, atau WebP.' }, 400);
    }
    if (file.size <= 0 || file.size > MAX_BYTES) {
      return jsonNoStore({ error: 'Ukuran foto maksimal 2 MB.' }, 400);
    }

    const arrayBuffer = await file.arrayBuffer();
    const path = `${user.id}/avatar.${ext}`;

    const { error: uploadErr } = await supabase.storage
      .from('avatars')
      .upload(path, new Uint8Array(arrayBuffer), {
        contentType: file.type,
        upsert: true,
        cacheControl: '3600',
      });

    if (uploadErr) {
      console.error('[POST /api/profile/avatar] upload error:', uploadErr);
      return jsonNoStore({ error: 'Gagal mengunggah foto profil. Coba lagi sebentar.' }, 500);
    }

    const { data: pub } = supabase.storage.from('avatars').getPublicUrl(path);
    const avatarUrl = `${pub.publicUrl}?v=${Date.now()}`;

    const { error: updateErr } = await supabase
      .from('profiles')
      .update({
        avatar_url: avatarUrl,
        updated_at: new Date().toISOString(),
      })
      .eq('user_id', user.id);

    if (updateErr) {
      console.error('[POST /api/profile/avatar] profile update error:', updateErr);
      return jsonNoStore({ error: 'Foto terunggah, tetapi gagal menyimpan ke profil.' }, 500);
    }

    return jsonNoStore({
      profile: {
        ...current,
        avatarUrl,
      },
    });
  } catch (err) {
    console.error('[POST /api/profile/avatar]', err);
    return jsonNoStore({ error: 'Gagal mengunggah foto profil.' }, 500);
  }
}
