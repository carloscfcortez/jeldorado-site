import { handle, ok, publicCache } from '@/server/http';
import { getMaterialCategories } from '@/server/services/materials';

export const GET = handle(async () => ok(await getMaterialCategories(), publicCache));
