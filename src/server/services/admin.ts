import 'server-only';
import { asc, count, desc, eq } from 'drizzle-orm';
import { db } from '@/server/db';
import { adminUsers, heroSlides, leads, materials, works } from '@/server/db/schema';

export async function getDashboardStats() {
  const [leadCounts, workCounts, [materialCount], [slideCount], recentLeads] = await Promise.all([
    db.select({ status: leads.status, total: count() }).from(leads).groupBy(leads.status),
    db.select({ published: works.published, total: count() }).from(works).groupBy(works.published),
    db.select({ total: count() }).from(materials),
    db.select({ total: count() }).from(heroSlides),
    db.select().from(leads).orderBy(desc(leads.createdAt)).limit(5),
  ]);

  const byStatus = Object.fromEntries(leadCounts.map((r) => [r.status, r.total]));
  const totalWorks = workCounts.reduce((acc, r) => acc + r.total, 0);

  return {
    leads: {
      total: leadCounts.reduce((acc, r) => acc + r.total, 0),
      novos: byStatus.novo ?? 0,
      emAtendimento: byStatus.em_atendimento ?? 0,
    },
    works: {
      total: totalWorks,
      published: workCounts.find((r) => r.published)?.total ?? 0,
    },
    materials: materialCount?.total ?? 0,
    heroSlides: slideCount?.total ?? 0,
    recentLeads,
  };
}

/** Usuários sem o hash da senha. */
export function listAdminUsers() {
  return db
    .select({
      id: adminUsers.id,
      name: adminUsers.name,
      email: adminUsers.email,
      lastLoginAt: adminUsers.lastLoginAt,
      createdAt: adminUsers.createdAt,
      updatedAt: adminUsers.updatedAt,
    })
    .from(adminUsers)
    .orderBy(asc(adminUsers.name));
}

export async function findAdminByEmail(email: string) {
  const [user] = await db.select().from(adminUsers).where(eq(adminUsers.email, email));
  return user ?? null;
}
