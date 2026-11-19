import { eq } from 'drizzle-orm';
import { loginSchema } from '@/lib/validations';
import { clearSessionCookie, setSessionCookie, verifyPassword } from '@/server/auth/session';
import { db } from '@/server/db';
import { adminUsers } from '@/server/db/schema';
import { ApiError, handle, ok, parseJson } from '@/server/http';
import { findAdminByEmail } from '@/server/services/admin';

export const POST = handle(async (req) => {
  const { email, password } = await parseJson(req, loginSchema);
  const user = await findAdminByEmail(email);
  const valid = user ? await verifyPassword(password, user.passwordHash) : false;

  if (!user || !valid) {
    await clearSessionCookie();
    // Pequeno atraso dificulta tentativas em massa.
    await new Promise((r) => setTimeout(r, 600));
    throw new ApiError(401, 'E-mail ou senha incorretos.');
  }

  await db.update(adminUsers).set({ lastLoginAt: new Date() }).where(eq(adminUsers.id, user.id));
  await setSessionCookie({ userId: user.id, name: user.name, email: user.email });
  return ok({ userId: user.id, name: user.name, email: user.email });
});
