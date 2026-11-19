import { testimonialSchema } from '@/lib/validations';
import { itemHandlers } from '@/server/crud';
import { testimonials } from '@/server/db/schema';

const handlers = itemHandlers({ table: testimonials, schema: testimonialSchema, label: 'Depoimento' });

export const GET = handlers.GET;
export const PUT = handlers.PUT;
export const PATCH = handlers.PATCH;
export const DELETE = handlers.DELETE;
