import { handle, ok, publicCache } from '@/server/http';
import { getTestimonials } from '@/server/services/content';

export const GET = handle(async () => ok(await getTestimonials(), publicCache));
