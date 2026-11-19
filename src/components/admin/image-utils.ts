/**
 * Reduz fotos grandes no navegador antes do upload (máx. 2400px, WebP).
 * Fotos de celular de 8–12 MB viram ~500 KB, ficam abaixo do limite da Vercel
 * e o site carrega mais rápido.
 */
export async function prepareImage(file: File, maxSize = 2400, quality = 0.85) {
  const keep = { blob: file as Blob, name: file.name };
  if (!file.type.startsWith('image/') || file.type === 'image/gif') return keep;

  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    return keep;
  }

  const scale = Math.min(1, maxSize / Math.max(bitmap.width, bitmap.height));
  if (scale === 1 && file.size <= 1_500_000) return keep;

  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext('2d')?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);

  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/webp', quality));
  if (!blob) return keep;
  return { blob, name: file.name.replace(/\.\w+$/, '') + '.webp' };
}
