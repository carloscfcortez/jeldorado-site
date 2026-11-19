import { queryOptions } from '@tanstack/react-query';
import { api } from '@/lib/api';
import type { LeadInput, LeadUpdateInput } from '@/lib/validations';
import type { Lead, LeadStatus } from '@/types';

export const leadKeys = {
  all: ['leads'] as const,
  list: (status?: LeadStatus) => [...leadKeys.all, 'list', status ?? 'todos'] as const,
};

/** Formulário público de orçamento. */
export const createLead = (input: LeadInput) =>
  api.post('leads', { json: input, retry: 0 }).json<{ ok: true }>();

export const adminLeadsQueryOptions = (status?: LeadStatus) =>
  queryOptions({
    queryKey: leadKeys.list(status),
    queryFn: () =>
      api.get('admin/leads', { searchParams: status ? { status } : {} }).json<Lead[]>(),
    refetchInterval: 60_000, // novos pedidos aparecem sem recarregar
  });

export const updateLead = ({ id, input }: { id: number; input: LeadUpdateInput }) =>
  api.patch(`admin/leads/${id}`, { json: input }).json<Lead>();

export const deleteLead = (id: number) => api.delete(`admin/leads/${id}`).json<{ id: number }>();
