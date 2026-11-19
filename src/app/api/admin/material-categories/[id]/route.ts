import { materialCategorySchema } from '@/lib/validations';
import { itemHandlers } from '@/server/crud';
import { materialCategories } from '@/server/db/schema';

const handlers = itemHandlers({ table: materialCategories, schema: materialCategorySchema, label: 'Categoria' });

export const GET = handlers.GET;
export const PUT = handlers.PUT;
export const PATCH = handlers.PATCH;
export const DELETE = handlers.DELETE;
