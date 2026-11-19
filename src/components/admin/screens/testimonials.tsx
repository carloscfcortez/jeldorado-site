'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useQuery } from '@tanstack/react-query';
import { Plus } from 'lucide-react';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Field, Input, Select, Textarea } from '@/components/ui/field';
import { testimonialSchema, type TestimonialInput } from '@/lib/validations';
import { adminTestimonialsQueryOptions, testimonialKeys, testimonialMutations } from '@/queries/testimonials';
import type { Testimonial } from '@/types';
import { useConfirm } from '../confirm';
import { numberOrNull, pickValues, SaveFooter } from '../form-kit';
import { Sheet, SheetForm } from '../sheet';
import { Switch } from '../switch';
import { Badge, EmptyState, ListSkeleton, PageTitle, ResourceList, ResourceRow } from '../ui';
import { handleFormError, useResourceMutations } from '../use-resource';

export function TestimonialsScreen() {
  const query = useQuery(adminTestimonialsQueryOptions());
  const items = query.data ?? [];
  const [editing, setEditing] = useState<Testimonial | 'new' | null>(null);
  const { confirm, dialog } = useConfirm();
  const m = useResourceMutations({
    fns: testimonialMutations,
    invalidate: [testimonialKeys.all],
    noun: { created: 'Depoimento criado', updated: 'Depoimento salvo', removed: 'Depoimento excluído' },
  });

  const newButton = (
    <Button onClick={() => setEditing('new')}>
      <Plus /> Novo depoimento
    </Button>
  );

  return (
    <>
      <PageTitle
        title="Depoimentos"
        description="Comentários de clientes exibidos na página inicial. Use avaliações reais, como as do Google."
        actions={newButton}
      />
      {query.isPending ? (
        <ListSkeleton rows={3} />
      ) : items.length === 0 ? (
        <EmptyState title="Nenhum depoimento" action={newButton} />
      ) : (
        <ResourceList>
          {items.map((t, i) => (
            <ResourceRow
              key={t.id}
              title={`“${t.content}”`}
              meta={[t.author, t.source && `via ${t.source}`, t.rating && `${t.rating} estrelas`].filter(Boolean).join(' — ')}
              badges={!t.active && <Badge tone="muted">Oculto</Badge>}
              onEdit={() => setEditing(t)}
              onMoveUp={i > 0 ? () => m.move(items, i, -1) : undefined}
              onMoveDown={i < items.length - 1 ? () => m.move(items, i, 1) : undefined}
              onDelete={async () => {
                if (await confirm({ title: 'Excluir este depoimento?' })) m.remove.mutate(t.id);
              }}
            />
          ))}
        </ResourceList>
      )}

      <Sheet open={!!editing} onClose={() => setEditing(null)} title={editing === 'new' ? 'Novo depoimento' : 'Editar depoimento'} size="md">
        {editing && (
          <TestimonialForm
            key={editing === 'new' ? 'new' : editing.id}
            initial={editing === 'new' ? null : editing}
            nextPosition={items.length + 1}
            saving={m.saving}
            onCancel={() => setEditing(null)}
            onSave={async (values) => {
              await m.save(editing === 'new' ? null : editing.id, values);
              setEditing(null);
            }}
          />
        )}
      </Sheet>
      {dialog}
    </>
  );
}

function TestimonialForm({
  initial,
  nextPosition,
  onSave,
  onCancel,
  saving,
}: {
  initial: Testimonial | null;
  nextPosition: number;
  onSave: (values: TestimonialInput) => Promise<void>;
  onCancel: () => void;
  saving: boolean;
}) {
  const form = useForm<TestimonialInput>({
    resolver: zodResolver(testimonialSchema),
    defaultValues: initial
      ? pickValues(testimonialSchema, initial)
      : { author: '', content: '', rating: null, source: 'Google', position: nextPosition, active: true },
  });
  const { register, control, formState: { errors } } = form;
  const submit = form.handleSubmit(async (values) => {
    try {
      await onSave(values);
    } catch (e) {
      handleFormError(e, form.setError);
    }
  });

  return (
    <SheetForm onSubmit={submit} footer={<SaveFooter onCancel={onCancel} saving={saving} />}>
      <Field label="Depoimento" htmlFor="content" error={errors.content?.message}>
        <Textarea id="content" rows={4} {...register('content')} />
      </Field>
      <Field label="Autor" htmlFor="author" error={errors.author?.message} hint="Nome ou “Cliente” se preferir não identificar.">
        <Input id="author" {...register('author')} />
      </Field>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Origem" htmlFor="source" optional>
          <Input id="source" placeholder="Google, Instagram…" {...register('source')} />
        </Field>
        <Field label="Nota" htmlFor="rating" optional>
          <Select id="rating" {...register('rating', { setValueAs: numberOrNull })}>
            <option value="">Sem nota</option>
            {[5, 4, 3, 2, 1].map((n) => (
              <option key={n} value={n}>
                {n} {n === 1 ? 'estrela' : 'estrelas'}
              </option>
            ))}
          </Select>
        </Field>
      </div>
      <Controller
        control={control}
        name="active"
        render={({ field }) => <Switch id="active" label="Mostrar no site" checked={field.value} onChange={field.onChange} />}
      />
    </SheetForm>
  );
}
