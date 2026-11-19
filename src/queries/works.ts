import { keepPreviousData, queryOptions } from '@tanstack/react-query';
import { api } from '@/lib/api';
import type { WorkCategoryInput, WorkFilters, WorkInput } from '@/lib/validations';
import type { Work, WorkCategory, WorkWithRelations } from '@/types';
import { adminCrud } from './crud';

/** Normaliza os filtros para gerar sempre a mesma query key. */
export function normalizeWorkFilters(filters: WorkFilters = {}): WorkFilters {
  const out: WorkFilters = {};
  const search = filters.search?.trim();
  if (search) out.search = search;
  if (filters.category) out.category = filters.category;
  if (filters.featured) out.featured = true;
  if (filters.limit) out.limit = filters.limit;
  return out;
}

export const workKeys = {
  all: ['works'] as const,
  lists: () => [...workKeys.all, 'list'] as const,
  list: (filters: WorkFilters = {}) => [...workKeys.lists(), normalizeWorkFilters(filters)] as const,
  detail: (slug: string) => [...workKeys.all, 'detail', slug] as const,
  categories: () => [...workKeys.all, 'categories'] as const,
  adminList: () => [...workKeys.all, 'admin', 'list'] as const,
  adminCategories: () => [...workKeys.all, 'admin', 'categories'] as const,
};

/* ── Público ─────────────────────────────────────────────────────────────── */

export const worksQueryOptions = (filters: WorkFilters = {}) => {
  const normalized = normalizeWorkFilters(filters);
  return queryOptions({
    queryKey: workKeys.list(normalized),
    queryFn: ({ signal }) =>
      api
        .get('works', {
          signal,
          searchParams: {
            ...(normalized.search && { search: normalized.search }),
            ...(normalized.category && { category: normalized.category }),
            ...(normalized.featured && { featured: 'true' }),
            ...(normalized.limit && { limit: String(normalized.limit) }),
          },
        })
        .json<WorkWithRelations[]>(),
    // Mantém a lista anterior na tela enquanto a nova busca carrega.
    placeholderData: keepPreviousData,
  });
};

export const workQueryOptions = (slug: string) =>
  queryOptions({
    queryKey: workKeys.detail(slug),
    queryFn: () => api.get(`works/${slug}`).json<WorkWithRelations>(),
  });

export const workCategoriesQueryOptions = () =>
  queryOptions({
    queryKey: workKeys.categories(),
    queryFn: () => api.get('work-categories').json<WorkCategory[]>(),
    staleTime: 5 * 60_000,
  });

/* ── Admin ───────────────────────────────────────────────────────────────── */

export const adminWorksQueryOptions = () =>
  queryOptions({
    queryKey: workKeys.adminList(),
    queryFn: () => api.get('admin/works').json<WorkWithRelations[]>(),
  });

export const adminWorkCategoriesQueryOptions = () =>
  queryOptions({
    queryKey: workKeys.adminCategories(),
    queryFn: () => api.get('admin/work-categories').json<WorkCategory[]>(),
  });

export const workMutations = adminCrud<Work, WorkInput>('works');
export const workCategoryMutations = adminCrud<WorkCategory, WorkCategoryInput>('work-categories');
