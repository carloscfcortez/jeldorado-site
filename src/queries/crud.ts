import { api } from '@/lib/api';

/**
 * Funções de mutation padrão para os recursos do admin
 * (POST /api/admin/x, PUT|PATCH|DELETE /api/admin/x/:id).
 */
export function adminCrud<T, Input>(resource: string) {
  const base = `admin/${resource}`;
  return {
    create: (input: Input) => api.post(base, { json: input }).json<T>(),
    update: ({ id, input }: { id: number; input: Input }) =>
      api.put(`${base}/${id}`, { json: input }).json<T>(),
    patch: ({ id, input }: { id: number; input: Partial<Input> }) =>
      api.patch(`${base}/${id}`, { json: input }).json<T>(),
    remove: (id: number) => api.delete(`${base}/${id}`).json<{ id: number }>(),
  };
}
