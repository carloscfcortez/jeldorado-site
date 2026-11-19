import { handle, ok, publicCache } from '@/server/http';
import { getWorkCategories } from '@/server/services/works';

export const GET = handle(async () => ok(await getWorkCategories(), publicCache));
