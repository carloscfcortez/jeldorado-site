import { materialSchema } from '@/lib/validations';
import { collectionHandlers } from '@/server/crud';
import { materials } from '@/server/db/schema';
import { adminHandle, ok } from '@/server/http';
import { getMaterials } from '@/server/services/materials';

const handlers = collectionHandlers({ table: materials, schema: materialSchema });

/** Lista com a categoria de cada material (inclui inativos). */
export const GET = adminHandle(async () => ok(await getMaterials({ includeInactive: true })));
export const POST = handlers.POST;
