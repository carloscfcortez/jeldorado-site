import 'server-only';
import { and, asc, eq, type SQL } from 'drizzle-orm';
import { cache } from 'react';
import { db } from '@/server/db';
import { materialCategories, materials } from '@/server/db/schema';

type Options = { includeInactive?: boolean };

export const getMaterialCategories = cache(async ({ includeInactive = false }: Options = {}) =>
  db
    .select()
    .from(materialCategories)
    .where(includeInactive ? undefined : eq(materialCategories.active, true))
    .orderBy(asc(materialCategories.position), asc(materialCategories.id)),
);

/** Categoria + materiais ativos (página /materiais/[slug]). */
export const getMaterialCategoryBySlug = cache(async (slug: string) => {
  const [category] = await db
    .select()
    .from(materialCategories)
    .where(and(eq(materialCategories.slug, slug), eq(materialCategories.active, true)));
  if (!category) return null;

  const items = await db
    .select()
    .from(materials)
    .where(and(eq(materials.categoryId, category.id), eq(materials.active, true)))
    .orderBy(asc(materials.position), asc(materials.id));

  return { ...category, materials: items };
});

/** Materiais com a categoria (listas, selects e admin). */
export async function getMaterials({
  categorySlug,
  includeInactive = false,
}: Options & { categorySlug?: string } = {}) {
  const conditions: SQL[] = [];
  if (!includeInactive) {
    conditions.push(eq(materials.active, true), eq(materialCategories.active, true));
  }
  if (categorySlug) conditions.push(eq(materialCategories.slug, categorySlug));

  const rows = await db
    .select({
      material: materials,
      category: {
        id: materialCategories.id,
        slug: materialCategories.slug,
        name: materialCategories.name,
      },
    })
    .from(materials)
    .innerJoin(materialCategories, eq(materials.categoryId, materialCategories.id))
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(asc(materialCategories.position), asc(materials.position), asc(materials.id));

  return rows.map(({ material, category }) => ({ ...material, category }));
}
