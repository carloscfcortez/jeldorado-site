import 'server-only';
import { and, asc, desc, eq, ne, or, sql, type AnyColumn, type SQL } from 'drizzle-orm';
import { alias } from 'drizzle-orm/pg-core';
import { cache } from 'react';
import { db } from '@/server/db';
import { materialCategories, materials, workCategories, works } from '@/server/db/schema';
import type { WorkFilters } from '@/lib/validations';

const materialCategory = alias(materialCategories, 'material_category');

const ACCENTS_FROM = 'áàâãäéèêëíìîïóòôõöúùûüçñ';
const ACCENTS_TO = 'aaaaaeeeeiiiiooooouuuucn';

/** Busca sem acento e sem diferenciar maiúsculas ("marmore" encontra "Mármore"). */
function normalizedColumn(column: AnyColumn) {
  return sql`translate(lower(${column}), ${ACCENTS_FROM}, ${ACCENTS_TO})`;
}

function normalizeTerm(term: string) {
  return term
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .replace(/[\\%_]/g, (c) => `\\${c}`);
}

function selectWorks() {
  return db
    .select({
      work: works,
      category: { id: workCategories.id, slug: workCategories.slug, name: workCategories.name },
      material: {
        slug: materials.slug,
        name: materials.name,
        categorySlug: materialCategory.slug,
      },
    })
    .from(works)
    .leftJoin(workCategories, eq(works.categoryId, workCategories.id))
    .leftJoin(materials, eq(works.materialId, materials.id))
    .leftJoin(materialCategory, eq(materials.categoryId, materialCategory.id));
}

type Row = Awaited<ReturnType<ReturnType<typeof selectWorks>['execute']>>[number];

const toWork = ({ work, category, material }: Row) => ({
  ...work,
  category,
  material:
    material?.slug && material.name
      ? { slug: material.slug, name: material.name, categorySlug: material.categorySlug ?? '' }
      : null,
});

export type WorkWithRelations = ReturnType<typeof toWork>;

export async function listWorks(
  filters: WorkFilters & { includeUnpublished?: boolean } = {},
): Promise<WorkWithRelations[]> {
  const conditions: SQL[] = [];
  if (!filters.includeUnpublished) conditions.push(eq(works.published, true));
  if (filters.category) conditions.push(eq(workCategories.slug, filters.category));
  if (filters.featured) conditions.push(eq(works.featured, true));

  const term = filters.search?.trim();
  if (term) {
    const pattern = `%${normalizeTerm(term)}%`;
    conditions.push(
      or(
        sql`${normalizedColumn(works.title)} like ${pattern}`,
        sql`${normalizedColumn(works.summary)} like ${pattern}`,
        sql`${normalizedColumn(works.description)} like ${pattern}`,
        sql`${normalizedColumn(works.location)} like ${pattern}`,
        sql`${normalizedColumn(workCategories.name)} like ${pattern}`,
        sql`${normalizedColumn(materials.name)} like ${pattern}`,
      )!,
    );
  }

  const query = selectWorks()
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(desc(works.featured), asc(works.position), desc(works.createdAt));

  const rows = filters.limit ? await query.limit(filters.limit) : await query;
  return rows.map(toWork);
}

export const getWorkBySlug = cache(async (slug: string) => {
  const [row] = await selectWorks().where(and(eq(works.slug, slug), eq(works.published, true)));
  return row ? toWork(row) : null;
});

export async function getRelatedWorks(work: { id: number; categoryId: number | null }, limit = 3) {
  const rows = await selectWorks()
    .where(and(eq(works.published, true), ne(works.id, work.id)))
    .orderBy(
      // Mesma categoria primeiro
      sql`case when ${works.categoryId} = ${work.categoryId ?? -1} then 0 else 1 end`,
      desc(works.featured),
      asc(works.position),
    )
    .limit(limit);
  return rows.map(toWork);
}

export const getWorkCategories = cache(async () =>
  db.select().from(workCategories).orderBy(asc(workCategories.position), asc(workCategories.id)),
);

/** Slugs publicados (generateStaticParams e sitemap). */
export async function getPublishedWorkSlugs() {
  return db
    .select({ slug: works.slug, updatedAt: works.updatedAt })
    .from(works)
    .where(eq(works.published, true));
}
