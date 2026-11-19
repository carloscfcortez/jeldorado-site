import { queryOptions } from '@tanstack/react-query';
import { api } from '@/lib/api';
import type { SettingsInput } from '@/lib/validations';
import type { SiteSettings } from '@/types';

export const settingsKeys = {
  all: ['settings'] as const,
  public: () => [...settingsKeys.all, 'public'] as const,
  admin: () => [...settingsKeys.all, 'admin'] as const,
};

export const settingsQueryOptions = () =>
  queryOptions({
    queryKey: settingsKeys.public(),
    queryFn: () => api.get('settings').json<SiteSettings>(),
    staleTime: 5 * 60_000,
  });

export const adminSettingsQueryOptions = () =>
  queryOptions({
    queryKey: settingsKeys.admin(),
    queryFn: () => api.get('admin/settings').json<SiteSettings>(),
  });

export const updateSettings = (input: SettingsInput) =>
  api.put('admin/settings', { json: input }).json<SiteSettings>();
