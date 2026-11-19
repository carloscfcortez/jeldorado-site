import { asc } from 'drizzle-orm';
import { testimonialSchema } from '@/lib/validations';
import { collectionHandlers } from '@/server/crud';
import { testimonials } from '@/server/db/schema';

const handlers = collectionHandlers({
  table: testimonials,
  schema: testimonialSchema,
  orderBy: [asc(testimonials.position), asc(testimonials.id)],
});

export const GET = handlers.GET;
export const POST = handlers.POST;
