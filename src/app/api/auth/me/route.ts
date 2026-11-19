import { adminHandle, ok, requireAdmin } from '@/server/http';

export const GET = adminHandle(async () => ok(await requireAdmin()));
