import { handle, ok, publicCache } from '@/server/http';
import { getSettings } from '@/server/services/settings';

export const GET = handle(async () => ok(await getSettings(), publicCache));
