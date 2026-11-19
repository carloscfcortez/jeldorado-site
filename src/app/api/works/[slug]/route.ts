import { ApiError, handle, ok, publicCache, type SlugParams } from '@/server/http';
import { getWorkBySlug } from '@/server/services/works';

export const GET = handle<SlugParams>(async (_req, { params }) => {
  const work = await getWorkBySlug((await params).slug);
  if (!work) throw new ApiError(404, 'Trabalho não encontrado.');
  return ok(work, publicCache);
});
