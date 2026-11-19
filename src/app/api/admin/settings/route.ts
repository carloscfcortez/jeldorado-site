import { settingsSchema } from '@/lib/validations';
import { revalidateSite } from '@/server/cache';
import { adminHandle, ok, parseJson } from '@/server/http';
import { getSettings, saveSettings } from '@/server/services/settings';

export const GET = adminHandle(async () => ok(await getSettings()));

export const PUT = adminHandle(async (req) => {
  const data = await parseJson(req, settingsSchema);
  const row = await saveSettings(data);
  revalidateSite();
  return ok(row);
});
