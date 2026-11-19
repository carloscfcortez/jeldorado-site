import { queryOptions } from '@tanstack/react-query';
import { api } from '@/lib/api';
import type { DashboardStats } from '@/types';

export const statsKeys = {
  dashboard: ['admin', 'stats'] as const,
};

export const dashboardStatsQueryOptions = () =>
  queryOptions({
    queryKey: statsKeys.dashboard,
    queryFn: () => api.get('admin/stats').json<DashboardStats>(),
  });

/** Regenera as páginas públicas na próxima visita. */
export const revalidateSiteNow = () =>
  api.post('admin/revalidate').json<{ ok: true }>();
