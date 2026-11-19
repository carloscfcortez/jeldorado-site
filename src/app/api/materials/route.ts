import { handle, ok, publicCache } from '@/server/http';
import { getMaterials } from '@/server/services/materials';

export const GET = handle(async (req) => {
  const categorySlug = new URL(req.url).searchParams.get('category') ?? undefined;
  return ok(await getMaterials({ categorySlug }), publicCache);
});
