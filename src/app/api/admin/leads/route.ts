import { desc, eq } from 'drizzle-orm';
import { leadStatuses } from '@/lib/validations';
import { db } from '@/server/db';
import { leads, type LeadStatus } from '@/server/db/schema';
import { adminHandle, ok } from '@/server/http';

export const GET = adminHandle(async (req) => {
  const status = new URL(req.url).searchParams.get('status');
  const valid = leadStatuses.includes(status as LeadStatus);
  const rows = await db
    .select()
    .from(leads)
    .where(valid ? eq(leads.status, status as LeadStatus) : undefined)
    .orderBy(desc(leads.createdAt));
  return ok(rows);
});
