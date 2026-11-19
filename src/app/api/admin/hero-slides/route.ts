import { asc } from 'drizzle-orm';
import { heroSlideSchema } from '@/lib/validations';
import { collectionHandlers } from '@/server/crud';
import { heroSlides } from '@/server/db/schema';

const handlers = collectionHandlers({
  table: heroSlides,
  schema: heroSlideSchema,
  orderBy: [asc(heroSlides.position), asc(heroSlides.id)],
});

export const GET = handlers.GET;
export const POST = handlers.POST;
