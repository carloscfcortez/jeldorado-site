import { createUserSchema } from '@/lib/validations';
import { hashPassword } from '@/server/auth/session';
import { db } from '@/server/db';
import { adminUsers } from '@/server/db/schema';
import { adminHandle, ok, parseJson } from '@/server/http';
import { listAdminUsers } from '@/server/services/admin';

export const GET = adminHandle(async () => ok(await listAdminUsers()));

export const POST = adminHandle(async (req) => {
  const { password, ...data } = await parseJson(req, createUserSchema);
  const [user] = await db
    .insert(adminUsers)
    .values({ ...data, passwordHash: await hashPassword(password) })
    .returning({ id: adminUsers.id, name: adminUsers.name, email: adminUsers.email });
  return ok(user, { status: 201 });
});
