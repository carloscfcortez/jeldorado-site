import { ApiError, handle, ok, publicCache, type SlugParams } from '@/server/http';
import { getMaterialCategoryBySlug } from '@/server/services/materials';

export const GET = handle<SlugParams>(async (_req, { params }) => {
  const category = await getMaterialCategoryBySlug((await params).slug);
  if (!category) throw new ApiError(404, 'Categoria não encontrada.');
  return ok(category, publicCache);
});
