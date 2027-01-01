'use client';

/**
 * Converts raster image uploads (PNG/JPG/etc.) to resized WebP directly in the browser
 * before uploading to Supabase Storage, reducing bandwidth & storage usage with zero server CPU cost.
 * Skips GIF (preserves animation) and already-WebP files.
 */
export async function convertImageToWebp(
  file: File,
  maxDimension = 1920,
  quality = 0.86,
): Promise<File> {
  if (typeof window === 'undefined') return file;
  if (!file.type.startsWith('image/') || file.type === 'image/gif' || file.type === 'image/webp') {
    return file;
  }

  let bitmap: ImageBitmap | null = null;
  try {
    bitmap = await createImageBitmap(file);
    let targetW = bitmap.width;
    let targetH = bitmap.height;

    if (targetW > maxDimension || targetH > maxDimension) {
      const scale = maxDimension / Math.max(targetW, targetH);
      targetW = Math.max(1, Math.round(targetW * scale));
      targetH = Math.max(1, Math.round(targetH * scale));
    }

    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    if (!ctx) return file;

    ctx.drawImage(bitmap, 0, 0, targetW, targetH);

    const blob = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob((result) => resolve(result), 'image/webp', quality);
    });
    if (!blob) return file;

    const baseName = file.name.replace(/\.[^.]+$/, '') || 'asset';
    return new File([blob], `${baseName}.webp`, { type: 'image/webp' });
  } catch {
    return file;
  } finally {
    bitmap?.close();
  }
}
