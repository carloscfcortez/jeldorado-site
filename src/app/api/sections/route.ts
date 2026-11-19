import { ApiError, handle, ok, publicCache } from '@/server/http';
import { getSections } from '@/server/services/content';

export const GET = handle(async (req) => {
  const page = new URL(req.url).searchParams.get('page') ?? 'home';
  if (page !== 'home' && page !== 'sobre') throw new ApiError(400, 'Página inválida.');
  return ok(await getSections(page), publicCache);
});
