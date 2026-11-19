'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useQuery } from '@tanstack/react-query';
import { Plus } from 'lucide-react';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Field, Input } from '@/components/ui/field';
import { heroSlideSchema, type HeroSlideInput } from '@/lib/validations';
import { adminHeroSlidesQueryOptions, heroSlideKeys, heroSlideMutations } from '@/queries/hero-slides';
import type { HeroSlide } from '@/types';
import { useConfirm } from '../confirm';
import { pickValues, SaveFooter } from '../form-kit';
import { ImageField } from '../image-field';
import { Sheet, SheetForm } from '../sheet';
import { Switch } from '../switch';
import { Badge, EmptyState, ListSkeleton, PageTitle, ResourceList, ResourceRow } from '../ui';
import { handleFormError, useResourceMutations } from '../use-resource';

export function HeroSlidesScreen() {
  const query = useQuery(adminHeroSlidesQueryOptions());
  const slides = query.data ?? [];
  const [editing, setEditing] = useState<HeroSlide | 'new' | null>(null);
  const { confirm, dialog } = useConfirm();
  const m = useResourceMutations({
    fns: heroSlideMutations,
    invalidate: [heroSlideKeys.all],
    noun: { created: 'Slide criado', updated: 'Slide salvo', removed: 'Slide excluído' },
  });

  const newButton = (
    <Button onClick={() => setEditing('new')}>
      <Plus /> Novo slide
    </Button>
  );

  return (
    <>
      <PageTitle
        title="Banner da home"
        description="As imagens que se alternam no topo da página inicial. Use fotos horizontais, de preferência com pelo menos 1920 px de largura."
        actions={newButton}
      />

      {query.isPending ? (
        <ListSkeleton rows={3} />
      ) : slides.length === 0 ? (
        <EmptyState title="Nenhum slide" description="Adicione pelo menos um slide para o topo da home." action={newButton} />
      ) : (
        <ResourceList>
          {slides.map((slide, i) => (
            <ResourceRow
              key={slide.id}
              thumb={slide.imageUrl}
              title={slide.title}
              meta={slide.subtitle || slide.ctaLabel}
              badges={!slide.active && <Badge tone="muted">Oculto</Badge>}
              onEdit={() => setEditing(slide)}
              onMoveUp={i > 0 ? () => m.move(slides, i, -1) : undefined}
              onMoveDown={i < slides.length - 1 ? () => m.move(slides, i, 1) : undefined}
              onDelete={async () => {
                if (await confirm({ title: 'Excluir este slide?', description: slide.title })) m.remove.mutate(slide.id);
              }}
            />
          ))}
        </ResourceList>
      )}

      <Sheet open={!!editing} onClose={() => setEditing(null)} title={editing === 'new' ? 'Novo slide' : 'Editar slide'}>
        {editing && (
          <HeroSlideForm
            key={editing === 'new' ? 'new' : editing.id}
            initial={editing === 'new' ? null : editing}
            nextPosition={slides.length + 1}
            onCancel={() => setEditing(null)}
            onSave={async (values) => {
              await m.save(editing === 'new' ? null : editing.id, values);
              setEditing(null);
            }}
            saving={m.saving}
          />
        )}
      </Sheet>
      {dialog}
    </>
  );
}

function HeroSlideForm({
  initial,
  nextPosition,
  onSave,
  onCancel,
  saving,
}: {
  initial: HeroSlide | null;
  nextPosition: number;
  onSave: (values: HeroSlideInput) => Promise<void>;
  onCancel: () => void;
  saving: boolean;
}) {
  const form = useForm<HeroSlideInput>({
    resolver: zodResolver(heroSlideSchema),
    defaultValues: initial
      ? pickValues(heroSlideSchema, initial)
      : { title: '', subtitle: '', imageUrl: '', imageAlt: '', ctaLabel: 'Solicitar orçamento', ctaHref: '/contato', position: nextPosition, active: true },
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
      <Controller
        control={control}
        name="imageUrl"
        render={({ field }) => (
          <ImageField label="Imagem" folder="hero" value={field.value} onChange={field.onChange} error={errors.imageUrl?.message} aspect="aspect-[3/1]" hint="A imagem recebe um escurecimento automático para o texto ficar legível." />
        )}
      />
      <Field label="Descrição da imagem" htmlFor="imageAlt" optional hint="Para leitores de tela e Google. Ex.: Bancada de granito preto em cozinha.">
        <Input id="imageAlt" {...register('imageAlt')} />
      </Field>
      <Field label="Título" htmlFor="title" error={errors.title?.message}>
        <Input id="title" {...register('title')} />
      </Field>
      <Field label="Subtítulo" htmlFor="subtitle" optional error={errors.subtitle?.message}>
        <Input id="subtitle" {...register('subtitle')} />
      </Field>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Texto do botão" htmlFor="ctaLabel" optional>
          <Input id="ctaLabel" {...register('ctaLabel')} />
        </Field>
        <Field label="Link do botão" htmlFor="ctaHref" optional error={errors.ctaHref?.message} hint="Ex.: /contato, /materiais">
          <Input id="ctaHref" {...register('ctaHref')} />
        </Field>
      </div>
      <Controller
        control={control}
        name="active"
        render={({ field }) => (
          <Switch id="active" label="Mostrar no site" checked={field.value} onChange={field.onChange} />
        )}
      />
    </SheetForm>
  );
}
