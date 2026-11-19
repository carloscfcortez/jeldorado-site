'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useQuery } from '@tanstack/react-query';
import { ExternalLink, Plus } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Field, Input, Select, Textarea } from '@/components/ui/field';
import { workCategorySchema, workSchema, type WorkCategoryInput, type WorkInput } from '@/lib/validations';
import { adminMaterialsQueryOptions } from '@/queries/materials';
import {
  adminWorkCategoriesQueryOptions,
  adminWorksQueryOptions,
  workCategoryMutations,
  workKeys,
  workMutations,
} from '@/queries/works';
import type { Work, WorkCategory, WorkWithRelations } from '@/types';
import { useConfirm } from '../confirm';
import { numberOrNull, pickValues, SaveFooter, useAutoSlug } from '../form-kit';
import { GalleryField } from '../gallery-field';
import { ImageField } from '../image-field';
import { Sheet, SheetForm } from '../sheet';
import { Switch } from '../switch';
import { Badge, EmptyState, ListSkeleton, PageTitle, ResourceList, ResourceRow, Tabs } from '../ui';
import { handleFormError, useResourceMutations } from '../use-resource';

type Tab = 'trabalhos' | 'tipos';

export function WorksScreen() {
  const [tab, setTab] = useState<Tab>('trabalhos');
  const works = useQuery(adminWorksQueryOptions());
  const categories = useQuery(adminWorkCategoriesQueryOptions());

  return (
    <>
      <PageTitle title="Trabalhos" description="Portfólio exibido na home e na página Trabalhos." />
      <Tabs<Tab>
        value={tab}
        onChange={setTab}
        items={[
          { value: 'trabalhos', label: 'Trabalhos', count: works.data?.length },
          { value: 'tipos', label: 'Tipos de projeto', count: categories.data?.length },
        ]}
      />
      {tab === 'trabalhos' ? (
        <WorksTab works={works.data} loading={works.isPending} categories={categories.data ?? []} />
      ) : (
        <CategoriesTab categories={categories.data} loading={categories.isPending} />
      )}
    </>
  );
}

/* ── Trabalhos ──────────────────────────────────────────────────────────── */

function WorksTab({
  works,
  loading,
  categories,
}: {
  works?: WorkWithRelations[];
  loading: boolean;
  categories: WorkCategory[];
}) {
  const [editing, setEditing] = useState<Work | 'new' | null>(null);
  const { confirm, dialog } = useConfirm();
  const m = useResourceMutations({
    fns: workMutations,
    invalidate: [workKeys.all],
    noun: { created: 'Trabalho criado', updated: 'Trabalho salvo', removed: 'Trabalho excluído' },
  });

  // Atalho do painel: /admin/trabalhos?novo=1
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get('novo')) setEditing('new');
  }, []);

  // A ordem no site é: destaques primeiro, depois a posição.
  const items = useMemo(() => [...(works ?? [])].sort((a, b) => a.position - b.position), [works]);

  if (loading) return <ListSkeleton />;

  const newButton = (
    <Button onClick={() => setEditing('new')}>
      <Plus /> Novo trabalho
    </Button>
  );

  return (
    <>
      <div className="mb-6 flex justify-end">{newButton}</div>
      {items.length === 0 ? (
        <EmptyState title="Nenhum trabalho ainda" description="Adicione fotos de projetos entregues para montar o portfólio." action={newButton} />
      ) : (
        <ResourceList>
          {items.map((w, i) => (
            <ResourceRow
              key={w.id}
              thumb={w.coverImageUrl || null}
              title={w.title}
              meta={[w.category?.name, w.material?.name, w.location].filter(Boolean).join(' — ') || w.summary}
              badges={
                <>
                  {!w.published && <Badge tone="muted">Rascunho</Badge>}
                  {w.featured && <Badge tone="warning">Destaque</Badge>}
                </>
              }
              extra={
                w.published ? (
                  <a href={`/trabalhos/${w.slug}`} target="_blank" rel="noopener" aria-label="Ver no site" className="hidden size-9 place-items-center rounded-[3px] text-stone hover:bg-carrara hover:text-ink sm:grid">
                    <ExternalLink className="size-4" />
                  </a>
                ) : null
              }
              onEdit={() => setEditing(w)}
              onMoveUp={i > 0 ? () => m.move(items, i, -1) : undefined}
              onMoveDown={i < items.length - 1 ? () => m.move(items, i, 1) : undefined}
              onDelete={async () => {
                if (await confirm({ title: `Excluir "${w.title}"?`, description: 'O trabalho sai do site imediatamente.' }))
                  m.remove.mutate(w.id);
              }}
            />
          ))}
        </ResourceList>
      )}

      <Sheet open={!!editing} onClose={() => setEditing(null)} title={editing === 'new' ? 'Novo trabalho' : 'Editar trabalho'}>
        {editing && (
          <WorkForm
            key={editing === 'new' ? 'new' : editing.id}
            initial={editing === 'new' ? null : editing}
            categories={categories}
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

function WorkForm({
  initial,
  categories,
  nextPosition,
  onSave,
  onCancel,
  saving,
}: {
  initial: Work | null;
  categories: WorkCategory[];
  nextPosition: number;
  onSave: (values: WorkInput) => Promise<void>;
  onCancel: () => void;
  saving: boolean;
}) {
  const materials = useQuery(adminMaterialsQueryOptions());
  const form = useForm<WorkInput>({
    resolver: zodResolver(workSchema),
    defaultValues: initial
      ? pickValues(workSchema, initial)
      : {
          slug: '',
          title: '',
          summary: '',
          description: '',
          categoryId: null,
          materialId: null,
          location: '',
          coverImageUrl: '',
          gallery: [],
          featured: false,
          published: true,
          position: nextPosition,
        },
  });
  const { register, control, watch, formState: { errors } } = form;
  const { onSlugInput } = useAutoSlug(form, 'title', 'slug', !initial);
  const published = watch('published');
  const cover = watch('coverImageUrl');

  const groups = useMemo(() => {
    const map = new Map<string, { id: number; name: string }[]>();
    for (const mat of materials.data ?? []) {
      map.set(mat.category.name, [...(map.get(mat.category.name) ?? []), { id: mat.id, name: mat.name }]);
    }
    return [...map.entries()];
  }, [materials.data]);

  const submit = form.handleSubmit(async (values) => {
    try {
      await onSave(values);
    } catch (e) {
      handleFormError(e, form.setError);
    }
  });

  return (
    <SheetForm onSubmit={submit} footer={<SaveFooter onCancel={onCancel} saving={saving} label={published ? 'Salvar e publicar' : 'Salvar rascunho'} />}>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Título" htmlFor="title" error={errors.title?.message}>
          <Input id="title" placeholder="Ex.: Bancada gourmet em granito" {...register('title')} />
        </Field>
        <Field label="Endereço (slug)" htmlFor="slug" error={errors.slug?.message}>
          <Input id="slug" {...register('slug', { onChange: onSlugInput })} />
        </Field>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Tipo de projeto" htmlFor="categoryId" optional>
          <Select id="categoryId" {...register('categoryId', { setValueAs: numberOrNull })}>
            <option value="">Sem tipo</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Pedra utilizada" htmlFor="materialId" optional>
          <Select id="materialId" {...register('materialId', { setValueAs: numberOrNull })}>
            <option value="">Não informar</option>
            {groups.map(([group, items]) => (
              <optgroup key={group} label={group}>
                {items.map((mat) => (
                  <option key={mat.id} value={mat.id}>
                    {mat.name}
                  </option>
                ))}
              </optgroup>
            ))}
          </Select>
        </Field>
      </div>
      <Field label="Local" htmlFor="location" optional hint="Ex.: Cuiabá – MT">
        <Input id="location" {...register('location')} />
      </Field>

      <Controller
        control={control}
        name="coverImageUrl"
        render={({ field }) => (
          <ImageField
            label="Foto de capa"
            folder="trabalhos"
            value={field.value}
            onChange={field.onChange}
            aspect="aspect-[4/3]"
            hint={!field.value && published ? 'Sem capa o card aparece sem foto. Recomendamos enviar uma.' : undefined}
          />
        )}
      />
      <Controller
        control={control}
        name="gallery"
        render={({ field }) => (
          <GalleryField
            label="Mais fotos"
            value={field.value.filter((u) => u !== cover)}
            onChange={field.onChange}
            hint="Aparecem na página do trabalho, depois da capa."
          />
        )}
      />

      <Field label="Resumo" htmlFor="summary" optional hint="Uma ou duas frases para o card.">
        <Textarea id="summary" rows={2} {...register('summary')} />
      </Field>
      <Field label="Descrição completa" htmlFor="description" optional>
        <Textarea id="description" rows={5} {...register('description')} />
      </Field>
      <Controller
        control={control}
        name="featured"
        render={({ field }) => (
          <Switch id="featured" label="Destaque" description="Aparece primeiro na home e no portfólio." checked={field.value} onChange={field.onChange} />
        )}
      />
      <Controller
        control={control}
        name="published"
        render={({ field }) => (
          <Switch id="published" label="Publicado" description="Desligado, o trabalho fica salvo como rascunho." checked={field.value} onChange={field.onChange} />
        )}
      />
    </SheetForm>
  );
}

/* ── Tipos de projeto ───────────────────────────────────────────────────── */

function CategoriesTab({ categories, loading }: { categories?: WorkCategory[]; loading: boolean }) {
  const [editing, setEditing] = useState<WorkCategory | 'new' | null>(null);
  const { confirm, dialog } = useConfirm();
  const m = useResourceMutations({
    fns: workCategoryMutations,
    invalidate: [workKeys.all],
    noun: { created: 'Tipo criado', updated: 'Tipo salvo', removed: 'Tipo excluído' },
  });
  const items = categories ?? [];
  if (loading) return <ListSkeleton rows={3} />;

  return (
    <>
      <div className="mb-6 flex justify-end">
        <Button onClick={() => setEditing('new')}>
          <Plus /> Novo tipo
        </Button>
      </div>
      <p className="mb-4 text-sm text-stone">Os tipos viram os filtros da página Trabalhos e as opções do formulário de orçamento.</p>
      <ResourceList>
        {items.map((c, i) => (
          <ResourceRow
            key={c.id}
            title={c.name}
            meta={`/trabalhos?categoria=${c.slug}`}
            onEdit={() => setEditing(c)}
            onMoveUp={i > 0 ? () => m.move(items, i, -1) : undefined}
            onMoveDown={i < items.length - 1 ? () => m.move(items, i, 1) : undefined}
            onDelete={async () => {
              if (await confirm({ title: `Excluir "${c.name}"?`, description: 'Os trabalhos deste tipo continuam no site, apenas sem tipo.' }))
                m.remove.mutate(c.id);
            }}
          />
        ))}
      </ResourceList>
      <Sheet open={!!editing} onClose={() => setEditing(null)} title={editing === 'new' ? 'Novo tipo de projeto' : 'Editar tipo de projeto'} size="md">
        {editing && (
          <WorkCategoryForm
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

function WorkCategoryForm({
  initial,
  nextPosition,
  onSave,
  onCancel,
  saving,
}: {
  initial: WorkCategory | null;
  nextPosition: number;
  onSave: (values: WorkCategoryInput) => Promise<void>;
  onCancel: () => void;
  saving: boolean;
}) {
  const form = useForm<WorkCategoryInput>({
    resolver: zodResolver(workCategorySchema),
    defaultValues: initial ? pickValues(workCategorySchema, initial) : { name: '', slug: '', position: nextPosition },
  });
  const { register, formState: { errors } } = form;
  const { onSlugInput } = useAutoSlug(form, 'name', 'slug', !initial);
  const submit = form.handleSubmit(async (values) => {
    try {
      await onSave(values);
    } catch (e) {
      handleFormError(e, form.setError);
    }
  });

  return (
    <SheetForm onSubmit={submit} footer={<SaveFooter onCancel={onCancel} saving={saving} />}>
      <Field label="Nome" htmlFor="name" error={errors.name?.message} hint="Ex.: Cubas esculpidas">
        <Input id="name" {...register('name')} />
      </Field>
      <Field label="Endereço (slug)" htmlFor="slug" error={errors.slug?.message}>
        <Input id="slug" {...register('slug', { onChange: onSlugInput })} />
      </Field>
    </SheetForm>
  );
}
