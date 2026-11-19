import { queryOptions } from '@tanstack/react-query';
import { api } from '@/lib/api';
import type { SectionInput } from '@/lib/validations';
import type { Section } from '@/types';
import { adminCrud } from './crud';

type Page = Section['page'];

export const sectionKeys = {
  all: ['sections'] as const,
  page: (page: Page) => [...sectionKeys.all, 'public', page] as const,
  admin: () => [...sectionKeys.all, 'admin'] as const,
};

export const sectionsQueryOptions = (page: Page) =>
  queryOptions({
    queryKey: sectionKeys.page(page),
    queryFn: () => api.get('sections', { searchParams: { page } }).json<Section[]>(),
  });

export const adminSectionsQueryOptions = () =>
  queryOptions({
    queryKey: sectionKeys.admin(),
    queryFn: () => api.get('admin/sections').json<Section[]>(),
  });

export const sectionMutations = adminCrud<Section, SectionInput>('sections');
