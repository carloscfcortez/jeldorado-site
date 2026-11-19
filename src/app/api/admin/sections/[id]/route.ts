import { sectionSchema } from '@/lib/validations';
import { itemHandlers } from '@/server/crud';
import { sections } from '@/server/db/schema';

const handlers = itemHandlers({ table: sections, schema: sectionSchema, label: 'Seção' });

export const GET = handlers.GET;
export const PUT = handlers.PUT;
export const PATCH = handlers.PATCH;
export const DELETE = handlers.DELETE;
