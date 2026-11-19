'use client';

import { useEffect, useRef } from 'react';
import type { FieldValues, Path, PathValue, UseFormReturn } from 'react-hook-form';
import type { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { slugify } from '@/lib/utils';

/** Extrai de uma entidade só os campos que o schema do formulário conhece. */
export function pickValues<S extends z.ZodObject>(schema: S, entity: object): z.input<S> {
  const source = entity as Record<string, unknown>;
  return Object.fromEntries(Object.keys(schema.shape).map((key) => [key, source[key]])) as z.input<S>;
}

export function SaveFooter({
  onCancel,
  saving,
  label = 'Salvar',
}: {
  onCancel: () => void;
  saving: boolean;
  label?: string;
}) {
  return (
    <>
      <Button variant="ghost" onClick={onCancel}>
        Cancelar
      </Button>
      <Button type="submit" disabled={saving}>
        {saving && <Spinner />}
        {label}
      </Button>
    </>
  );
}

/**
 * Gera o slug a partir do nome enquanto o usuário não editar o slug manualmente
 * (só em itens novos — mudar o slug de um item publicado quebra links).
 */
export function useAutoSlug<F extends FieldValues>(
  form: UseFormReturn<F>,
  source: Path<F>,
  target: Path<F>,
  enabled: boolean,
) {
  const edited = useRef(false);
  const value = form.watch(source) as unknown as string;

  useEffect(() => {
    if (!enabled || edited.current) return;
    form.setValue(target, slugify(value ?? '') as PathValue<F, Path<F>>, { shouldValidate: false });
  }, [value, enabled, form, target]);

  return {
    onSlugInput: () => {
      edited.current = true;
    },
  };
}

/** Converte "" → null e string numérica → number em selects/inputs opcionais. */
export const numberOrNull = (v: unknown) => (v === '' || v === null || v === undefined ? null : Number(v));
