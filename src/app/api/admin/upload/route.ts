import { randomBytes } from 'node:crypto';
import { requireAdmin } from '@/lib/account/server';
import { jsonNoStore } from '@/lib/rooms/store';
import { getSupabaseServerClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

const ALLOWED_FOLDERS = new Map<string, number>([
  ['stickers', 1024 * 1024], // 1 MB
  ['themes/room-bg', 2 * 1024 * 1024], // 2 MB
  ['themes/table-desktop', 2 * 1024 * 1024],
  ['themes/table-mobile', 2 * 1024 * 1024],
  ['themes/card-back', 2 * 1024 * 1024],
  ['themes/preview', 2 * 1024 * 1024],
  ['themes/banner', 2 * 1024 * 1024],
  ['themes/avatar-frame', 2 * 1024 * 1024],
  ['themes/share-card', 2 * 1024 * 1024],
]);

const MIME_TO_EXT: Record<string, string> = {
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
  'image/jpeg': 'jpg',
};

export async function POST(request: Request): Promise<Response> {
  try {
    const guard = await requireAdmin(request);
    if (!guard.ok) return jsonNoStore({ error: guard.error }, guard.status);
    const supabase = getSupabaseServerClient();
    if (!supabase) return jsonNoStore({ error: 'Penyimpanan aset belum aktif.' }, 503);

    const formData = await request.formData().catch(() => null);
    const file = formData?.get('file');
    if (!(file instanceof File)) {
      return jsonNoStore({ error: 'Pilih file gambar terlebih dahulu.' }, 400);
    }

    const rawFolder = formData?.get('folder');
    const folder = typeof rawFolder === 'string' && rawFolder.trim() ? rawFolder.trim() : 'stickers';
    const maxBytes = ALLOWED_FOLDERS.get(folder);
    if (!maxBytes) {
      return jsonNoStore({ error: 'Folder tujuan unggahan tidak valid.' }, 400);
    }

    const ext = MIME_TO_EXT[file.type];
    if (!ext) {
      return jsonNoStore({ error: 'Format gambar harus PNG, WebP, GIF, atau JPG.' }, 400);
    }
    if (file.size <= 0 || file.size > maxBytes) {
      const maxMb = Math.round(maxBytes / (1024 * 1024));
      return jsonNoStore({ error: `Ukuran gambar maksimal ${maxMb} MB.` }, 400);
    }

    const path = `${folder}/${Date.now()}-${randomBytes(4).toString('hex')}.${ext}`;
    const buffer = await file.arrayBuffer();

    const { error: uploadErr } = await supabase.storage
      .from('cms-assets')
      .upload(path, new Uint8Array(buffer), {
        contentType: file.type,
        upsert: false,
        cacheControl: '86400',
      });

    if (uploadErr) {
      console.error('[POST /api/admin/upload]', uploadErr);
      return jsonNoStore({ error: 'Gagal mengunggah gambar. Coba lagi sebentar.' }, 500);
    }

    const { data: pub } = supabase.storage.from('cms-assets').getPublicUrl(path);
    return jsonNoStore({ url: pub.publicUrl, message: 'Gambar berhasil diunggah!' }, 201);
  } catch (err) {
    console.error('[POST /api/admin/upload]', err);
    return jsonNoStore({ error: 'Gagal mengunggah gambar.' }, 500);
  }
}
