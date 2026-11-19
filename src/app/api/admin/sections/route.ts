import { asc } from 'drizzle-orm';
import { sectionSchema } from '@/lib/validations';
import { collectionHandlers } from '@/server/crud';
import { sections } from '@/server/db/schema';

const handlers = collectionHandlers({
  table: sections,
  schema: sectionSchema,
  orderBy: [asc(sections.page), asc(sections.position), asc(sections.id)],
});

export const GET = handlers.GET;
export const POST = handlers.POST;
