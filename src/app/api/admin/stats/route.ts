import { adminHandle, ok } from '@/server/http';
import { getDashboardStats } from '@/server/services/admin';

export const GET = adminHandle(async () => ok(await getDashboardStats()));
