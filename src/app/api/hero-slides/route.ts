import { handle, ok, publicCache } from '@/server/http';
import { getHeroSlides } from '@/server/services/content';

export const GET = handle(async () => ok(await getHeroSlides(), publicCache));
