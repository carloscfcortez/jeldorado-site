import { count, eq } from 'drizzle-orm';
import { updateUserSchema } from '@/lib/validations';
import { hashPassword } from '@/server/auth/session';
import { db } from '@/server/db';
import { adminUsers } from '@/server/db/schema';
import {
  ApiError,
  adminHandle,
  ok,
  parseId,
  parseJson,
  requireAdmin,
  type IdParams,
} from '@/server/http';

export const PATCH = adminHandle<IdParams>(async (req, { params }) => {
  const id = parseId((await params).id);
  const { name, password } = await parseJson(req, updateUserSchema);
  const [user] = await db
    .update(adminUsers)
    .set({
      ...(name ? { name } : {}),
      ...(password ? { passwordHash: await hashPassword(password) } : {}),
    })
    .where(eq(adminUsers.id, id))
    .returning({ id: adminUsers.id, name: adminUsers.name, email: adminUsers.email });
  if (!user) throw new ApiError(404, 'Usuário não encontrado.');
  return ok(user);
});

export const DELETE = adminHandle<IdParams>(async (_req, { params }) => {
  const id = parseId((await params).id);
  const session = await requireAdmin();
  if (session.userId === id) throw new ApiError(400, 'Você não pode remover o próprio usuário.');

  const [{ total }] = await db.select({ total: count() }).from(adminUsers);
  if (total <= 1) throw new ApiError(400, 'É preciso manter pelo menos um usuário.');

  const [row] = await db
    .delete(adminUsers)
    .where(eq(adminUsers.id, id))
    .returning({ id: adminUsers.id });
  if (!row) throw new ApiError(404, 'Usuário não encontrado.');
  return ok(row);
});
