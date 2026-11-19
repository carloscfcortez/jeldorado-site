'use client';

import { useMutation, useQueryClient, type QueryKey } from '@tanstack/react-query';
import type { FieldValues, Path, UseFormSetError } from 'react-hook-form';
import { toast } from 'sonner';
import { getErrorMessage, getFieldErrors } from '@/lib/api';

type CrudFns<T, Input> = {
  create: (input: Input) => Promise<T>;
  update: (args: { id: number; input: Input }) => Promise<T>;
  patch: (args: { id: number; input: Partial<Input> }) => Promise<T>;
  remove: (id: number) => Promise<{ id: number }>;
};

/**
 * Mutations padrão de um recurso do admin com toasts e invalidação das queries
 * (lista do admin + dados públicos relacionados).
 */
export function useResourceMutations<T, Input>({
  fns,
  invalidate,
  noun,
}: {
  fns: CrudFns<T, Input>;
  invalidate: QueryKey[];
  /** Ex.: { created: 'Slide criado', updated: 'Slide salvo', removed: 'Slide excluído' } */
  noun: { created: string; updated: string; removed: string };
}) {
  const queryClient = useQueryClient();
  const refresh = () =>
    Promise.all(invalidate.map((queryKey) => queryClient.invalidateQueries({ queryKey })));

  const create = useMutation({
    mutationFn: fns.create,
    onSuccess: async () => {
      toast.success(noun.created);
      await refresh();
    },
  });
  const update = useMutation({
    mutationFn: fns.update,
    onSuccess: async () => {
      toast.success(noun.updated);
      await refresh();
    },
  });
  const patch = useMutation({
    mutationFn: fns.patch,
    onSuccess: refresh,
    onError: (e) => toast.error(getErrorMessage(e)),
  });
  const remove = useMutation({
    mutationFn: fns.remove,
    onSuccess: async () => {
      toast.success(noun.removed);
      await refresh();
    },
    onError: (e) => toast.error(getErrorMessage(e)),
  });

  return {
    create,
    update,
    patch,
    remove,
    saving: create.isPending || update.isPending,
    save: (id: number | null, input: Input) =>
      id ? update.mutateAsync({ id, input }) : create.mutateAsync(input),
    /** Troca a posição de dois itens vizinhos e renumera a lista. */
    move: async (items: { id: number; position: number }[], index: number, direction: -1 | 1) => {
      const target = index + direction;
      if (target < 0 || target >= items.length) return;
      const ordered = [...items];
      [ordered[index], ordered[target]] = [ordered[target], ordered[index]];
      const changes = ordered
        .map((item, i) => ({ id: item.id, position: i + 1, before: item.position }))
        .filter((c) => c.position !== c.before);
      await Promise.all(
        changes.map((c) => fns.patch({ id: c.id, input: { position: c.position } as unknown as Partial<Input> })),
      ).catch((e) => toast.error(getErrorMessage(e)));
      await refresh();
    },
  };
}

/** Aplica no formulário os erros por campo devolvidos pela API (422) e mostra um toast. */
export function handleFormError<F extends FieldValues>(error: unknown, setError: UseFormSetError<F>) {
  const fields = getFieldErrors(error);
  for (const [name, messages] of Object.entries(fields)) {
    if (messages?.[0]) setError(name as Path<F>, { message: messages[0] });
  }
  toast.error(getErrorMessage(error));
}
