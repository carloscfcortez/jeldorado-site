import { workCategorySchema } from '@/lib/validations';
import { itemHandlers } from '@/server/crud';
import { workCategories } from '@/server/db/schema';

const handlers = itemHandlers({ table: workCategories, schema: workCategorySchema, label: 'Categoria' });

export const GET = handlers.GET;
export const PUT = handlers.PUT;
export const PATCH = handlers.PATCH;
export const DELETE = handlers.DELETE;
