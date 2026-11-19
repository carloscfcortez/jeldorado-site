import { queryOptions } from '@tanstack/react-query';
import { api } from '@/lib/api';
import type { MaterialCategoryInput, MaterialInput } from '@/lib/validations';
import type {
  Material,
  MaterialCategory,
  MaterialCategoryWithMaterials,
  MaterialWithCategory,
} from '@/types';
import { adminCrud } from './crud';

export const materialKeys = {
  all: ['materials'] as const,
  categories: () => [...materialKeys.all, 'categories'] as const,
  category: (slug: string) => [...materialKeys.categories(), slug] as const,
  list: (categorySlug?: string) => [...materialKeys.all, 'list', categorySlug ?? 'all'] as const,
  adminCategories: () => [...materialKeys.all, 'admin', 'categories'] as const,
  adminList: () => [...materialKeys.all, 'admin', 'list'] as const,
};

/* ── Público ─────────────────────────────────────────────────────────────── */

export const materialCategoriesQueryOptions = () =>
  queryOptions({
    queryKey: materialKeys.categories(),
    queryFn: () => api.get('material-categories').json<MaterialCategory[]>(),
  });

export const materialCategoryQueryOptions = (slug: string) =>
  queryOptions({
    queryKey: materialKeys.category(slug),
    queryFn: () => api.get(`material-categories/${slug}`).json<MaterialCategoryWithMaterials>(),
  });

export const materialsQueryOptions = (categorySlug?: string) =>
  queryOptions({
    queryKey: materialKeys.list(categorySlug),
    queryFn: () =>
      api
        .get('materials', { searchParams: categorySlug ? { category: categorySlug } : {} })
        .json<MaterialWithCategory[]>(),
    staleTime: 5 * 60_000,
  });

/* ── Admin ───────────────────────────────────────────────────────────────── */

export const adminMaterialCategoriesQueryOptions = () =>
  queryOptions({
    queryKey: materialKeys.adminCategories(),
    queryFn: () => api.get('admin/material-categories').json<MaterialCategory[]>(),
  });

export const adminMaterialsQueryOptions = () =>
  queryOptions({
    queryKey: materialKeys.adminList(),
    queryFn: () => api.get('admin/materials').json<MaterialWithCategory[]>(),
  });

export const materialCategoryMutations = adminCrud<MaterialCategory, MaterialCategoryInput>(
  'material-categories',
);
export const materialMutations = adminCrud<Material, MaterialInput>('materials');
