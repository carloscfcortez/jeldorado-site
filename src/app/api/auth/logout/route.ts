import { clearSessionCookie } from '@/server/auth/session';
import { handle, ok } from '@/server/http';

export const POST = handle(async () => {
  await clearSessionCookie();
  return ok({ ok: true });
});
