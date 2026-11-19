import { workSchema } from '@/lib/validations';
import { itemHandlers } from '@/server/crud';
import { works } from '@/server/db/schema';

const handlers = itemHandlers({ table: works, schema: workSchema, label: 'Trabalho' });

export const GET = handlers.GET;
export const PUT = handlers.PUT;
export const PATCH = handlers.PATCH;
export const DELETE = handlers.DELETE;
