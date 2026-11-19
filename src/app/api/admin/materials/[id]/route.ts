import { materialSchema } from '@/lib/validations';
import { itemHandlers } from '@/server/crud';
import { materials } from '@/server/db/schema';

const handlers = itemHandlers({ table: materials, schema: materialSchema, label: 'Material' });

export const GET = handlers.GET;
export const PUT = handlers.PUT;
export const PATCH = handlers.PATCH;
export const DELETE = handlers.DELETE;
