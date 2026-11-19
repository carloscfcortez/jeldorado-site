import { workSchema } from '@/lib/validations';
import { collectionHandlers } from '@/server/crud';
import { works } from '@/server/db/schema';
import { adminHandle, ok } from '@/server/http';
import { listWorks } from '@/server/services/works';

const handlers = collectionHandlers({ table: works, schema: workSchema });

/** Lista com categoria e material (inclui rascunhos). */
export const GET = adminHandle(async () => ok(await listWorks({ includeUnpublished: true })));
export const POST = handlers.POST;
