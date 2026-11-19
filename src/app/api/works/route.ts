import { workFiltersSchema } from '@/lib/validations';
import { handle, ok, publicCache } from '@/server/http';
import { listWorks } from '@/server/services/works';

export const GET = handle(async (req) => {
  const raw = Object.fromEntries(new URL(req.url).searchParams);
  const { featured, ...filters } = workFiltersSchema.parse(raw);
  const works = await listWorks({ ...filters, featured: featured === 'true' });
  return ok(works, publicCache);
});
