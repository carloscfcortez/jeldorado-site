import { asc } from 'drizzle-orm';
import { materialCategorySchema } from '@/lib/validations';
import { collectionHandlers } from '@/server/crud';
import { materialCategories } from '@/server/db/schema';

const handlers = collectionHandlers({
  table: materialCategories,
  schema: materialCategorySchema,
  orderBy: [asc(materialCategories.position), asc(materialCategories.id)],
});

export const GET = handlers.GET;
export const POST = handlers.POST;
