import { api } from '@/lib/api';

export type UploadFolder = 'hero' | 'secoes' | 'materiais' | 'trabalhos' | 'geral';

/** Envia uma imagem (já otimizada no navegador) e devolve a URL pública. */
export async function uploadImage(file: Blob, folder: UploadFolder, filename = 'imagem') {
  const body = new FormData();
  body.append('file', file, filename);
  body.append('folder', folder);
  return api.post('admin/upload', { body, timeout: 60_000, retry: 0 }).json<{ url: string }>();
}
