import 'server-only';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { put } from '@vercel/blob';
import { ApiError } from './http';

export const MAX_UPLOAD_BYTES = 4 * 1024 * 1024; // limite de body das funções da Vercel é 4,5 MB

const EXTENSIONS: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/avif': 'avif',
  'image/gif': 'gif',
};

const FOLDERS = new Set(['hero', 'secoes', 'materiais', 'trabalhos', 'geral']);

/**
 * Salva a imagem no Vercel Blob (produção) ou em public/uploads (dev local,
 * quando BLOB_READ_WRITE_TOKEN não está configurado). Retorna a URL pública.
 */
export async function saveImage(file: File, folder: string) {
  const ext = EXTENSIONS[file.type];
  if (!ext) throw new ApiError(415, 'Formato não suportado. Use JPG, PNG, WebP, AVIF ou GIF.');
  if (file.size > MAX_UPLOAD_BYTES) throw new ApiError(413, 'Imagem maior que 4 MB.');

  const safeFolder = FOLDERS.has(folder) ? folder : 'geral';
  const name = `${safeFolder}/${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${ext}`;

  if (process.env.BLOB_READ_WRITE_TOKEN) {
    const blob = await put(name, file, { access: 'public', contentType: file.type });
    return blob.url;
  }

  if (process.env.VERCEL) {
    throw new ApiError(
      500,
      'Upload não configurado: conecte o Vercel Blob ao projeto (BLOB_READ_WRITE_TOKEN).',
    );
  }

  // Desenvolvimento local: grava em public/uploads (servido pelo `next dev`).
  const target = path.join(process.cwd(), 'public', 'uploads', name);
  await mkdir(path.dirname(target), { recursive: true });
  await writeFile(target, Buffer.from(await file.arrayBuffer()));
  return `/uploads/${name}`;
}
