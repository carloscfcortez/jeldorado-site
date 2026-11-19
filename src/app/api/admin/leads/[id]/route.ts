import { eq } from 'drizzle-orm';
import { leadUpdateSchema } from '@/lib/validations';
import { db } from '@/server/db';
import { leads } from '@/server/db/schema';
import { ApiError, adminHandle, ok, parseId, parseJson, type IdParams } from '@/server/http';

export const PATCH = adminHandle<IdParams>(async (req, { params }) => {
  const id = parseId((await params).id);
  const data = await parseJson(req, leadUpdateSchema);
  const [row] = await db.update(leads).set(data).where(eq(leads.id, id)).returning();
  if (!row) throw new ApiError(404, 'Orçamento não encontrado.');
  return ok(row);
});

export const DELETE = adminHandle<IdParams>(async (_req, { params }) => {
  const id = parseId((await params).id);
  const [row] = await db.delete(leads).where(eq(leads.id, id)).returning({ id: leads.id });
  if (!row) throw new ApiError(404, 'Orçamento não encontrado.');
  return ok(row);
});
