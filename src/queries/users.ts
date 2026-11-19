import { queryOptions } from '@tanstack/react-query';
import { api } from '@/lib/api';
import type { CreateUserInput, UpdateUserInput } from '@/lib/validations';
import type { AdminUser } from '@/types';

export const userKeys = {
  all: ['admin-users'] as const,
  list: () => [...userKeys.all, 'list'] as const,
};

export const adminUsersQueryOptions = () =>
  queryOptions({
    queryKey: userKeys.list(),
    queryFn: () => api.get('admin/users').json<AdminUser[]>(),
  });

export const createUser = (input: CreateUserInput) =>
  api.post('admin/users', { json: input }).json<AdminUser>();

export const updateUser = ({ id, input }: { id: number; input: UpdateUserInput }) =>
  api.patch(`admin/users/${id}`, { json: input }).json<AdminUser>();

export const deleteUser = (id: number) => api.delete(`admin/users/${id}`).json<{ id: number }>();
