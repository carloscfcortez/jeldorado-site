import { asc } from 'drizzle-orm';
import { workCategorySchema } from '@/lib/validations';
import { collectionHandlers } from '@/server/crud';
import { workCategories } from '@/server/db/schema';

const handlers = collectionHandlers({
  table: workCategories,
  schema: workCategorySchema,
  orderBy: [asc(workCategories.position), asc(workCategories.id)],
});

export const GET = handlers.GET;
export const POST = handlers.POST;
