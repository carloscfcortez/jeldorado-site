import { ApiError, adminHandle, ok } from '@/server/http';
import { saveImage } from '@/server/storage';

export const POST = adminHandle(async (req) => {
  const form = await req.formData().catch(() => null);
  const file = form?.get('file');
  if (!(file instanceof File)) throw new ApiError(400, 'Nenhum arquivo enviado.');
  const folder = String(form?.get('folder') ?? 'geral');
  const url = await saveImage(file, folder);
  return ok({ url }, { status: 201 });
});
