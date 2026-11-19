import { heroSlideSchema } from '@/lib/validations';
import { itemHandlers } from '@/server/crud';
import { heroSlides } from '@/server/db/schema';

const handlers = itemHandlers({ table: heroSlides, schema: heroSlideSchema, label: 'Slide' });

export const GET = handlers.GET;
export const PUT = handlers.PUT;
export const PATCH = handlers.PATCH;
export const DELETE = handlers.DELETE;
