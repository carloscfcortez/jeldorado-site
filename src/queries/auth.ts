import { queryOptions } from '@tanstack/react-query';
import { api } from '@/lib/api';
import type { LoginInput } from '@/lib/validations';
import type { SessionUser } from '@/types';

export const authKeys = {
  me: ['auth', 'me'] as const,
};

export const meQueryOptions = () =>
  queryOptions({
    queryKey: authKeys.me,
    queryFn: () => api.get('auth/me').json<SessionUser>(),
    staleTime: 5 * 60_000,
    retry: false,
  });

export const login = (input: LoginInput) =>
  api.post('auth/login', { json: input, retry: 0 }).json<SessionUser>();

export const logout = () => api.post('auth/logout').json<{ ok: true }>();
