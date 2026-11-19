'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useQuery } from '@tanstack/react-query';
import { Plus } from 'lucide-react';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Field, Input, Select, Textarea } from '@/components/ui/field';
import {
  materialCategorySchema,
  materialSchema,
  type MaterialCategoryInput,
  type MaterialInput,
} from '@/lib/validations';
import {
  adminMaterialCategoriesQueryOptions,
  adminMaterialsQueryOptions,
  materialCategoryMutations,
  materialKeys,
  materialMutations,
} from '@/queries/materials';
import { workKeys } from '@/queries/works';
import type { Material, MaterialCategory, MaterialWithCategory } from '@/types';
import { useConfirm } from '../confirm';
import { pickValues, SaveFooter, useAutoSlug } from '../form-kit';
import { ImageField } from '../image-field';
import { Sheet, SheetForm } from '../sheet';
import { Switch } from '../switch';
import { TagsField } from '../tags-field';
import { Badge, EmptyState, ListSkeleton, PageTitle, ResourceList, ResourceRow, Tabs } from '../ui';
import { handleFormError, useResourceMutations } from '../use-resource';

type Tab = 'pedras' | 'categorias';

export function MaterialsScreen() {
  const [tab, setTab] = useState<Tab>('pedras');
  const categories = useQuery(adminMaterialCategoriesQueryOptions());
  const materials = useQuery(adminMaterialsQueryOptions());

  return (
    <>
      <PageTitle
        title="Materiais"
        description="Pedras exibidas nas páginas de materiais e no mostruário da home, organizadas por categoria."
      />
      <Tabs<Tab>
        value={tab}
        onChange={setTab}
        items={[
          { value: 'pedras', label: 'Pedras', count: materials.data?.length },
          { value: 'categorias', label: 'Categorias', count: categories.data?.length },
        ]}
      />
      {tab === 'pedras' ? (
        <MaterialsTab categories={categories.data ?? []} materials={materials.data} loading={materials.isPending} />
      ) : (
        <CategoriesTab categories={categories.data} loading={categories.isPending} />
      )}
    </>
  );
}

/* ── Pedras ─────────────────────────────────────────────────────────────── */

function MaterialsTab({
  categories,
  materials,
  loading,
}: {
  categories: MaterialCategory[];
  materials?: MaterialWithCategory[];
  loading: boolean;
}) {
  const [editing, setEditing] = useState<Material | 'new' | null>(null);
  const { confirm, dialog } = useConfirm();
  const m = useResourceMutations({
    fns: materialMutations,
    // Trabalhos exibem o nome do material, então também são atualizados.
    invalidate: [materialKeys.all, workKeys.all],
    noun: { created: 'Pedra adicionada', updated: 'Pedra salva', removed: 'Pedra excluída' },
  });

  if (loading) return <ListSkeleton />;

  return (
    <>
      <div className="mb-6 flex justify-end">
        <Button onClick={() => setEditing('new')} disabled={!categories.length}>
          <Plus /> Nova pedra
        </Button>
      </div>

      {!categories.length ? (
        <EmptyState title="Crie uma categoria primeiro" description="Ex.: Granitos, Mármores, Quartzos." />
      ) : (
        <div className="space-y-8">
          {categories.map((category) => {
            const items = (materials ?? []).filter((mat) => mat.categoryId === category.id);
            return (
              <section key={category.id}>
                <h2 className="mb-3 font-sans text-sm font-semibold text-stone">{category.name}</h2>
                {items.length === 0 ? (
                  <EmptyState title={`Nenhuma pedra em ${category.name.toLowerCase()}`} />
                ) : (
                  <ResourceList>
                    {items.map((mat, i) => (
                      <ResourceRow
                        key={mat.id}
                        thumb={mat.imageUrl || null}
                        title={mat.name}
                        meta={mat.applications.join(', ') || mat.description}
                        badges={
                          <>
                            {mat.featured && <Badge tone="warning">Destaque</Badge>}
                            {!mat.active && <Badge tone="muted">Oculta</Badge>}
                          </>
                        }
                        onEdit={() => setEditing(mat)}
                        onMoveUp={i > 0 ? () => m.move(items, i, -1) : undefined}
                        onMoveDown={i < items.length - 1 ? () => m.move(items, i, 1) : undefined}
                        onDelete={async () => {
                          if (await confirm({ title: `Excluir ${mat.name}?`, description: 'Trabalhos que usam esta pedra ficarão sem material associado.' }))
                            m.remove.mutate(mat.id);
                        }}
                      />
                    ))}
                  </ResourceList>
                )}
              </section>
            );
          })}
        </div>
      )}

      <Sheet open={!!editing} onClose={() => setEditing(null)} title={editing === 'new' ? 'Nova pedra' : 'Editar pedra'}>
        {editing && (
          <MaterialForm
            key={editing === 'new' ? 'new' : editing.id}
            initial={editing === 'new' ? null : editing}
            categories={categories}
            countIn={(categoryId) => (materials ?? []).filter((mat) => mat.categoryId === categoryId).length}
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

function MaterialForm({
  initial,
  categories,
  countIn,
  onSave,
  onCancel,
  saving,
}: {
  initial: Material | null;
  categories: MaterialCategory[];
  countIn: (categoryId: number) => number;
  onSave: (values: MaterialInput) => Promise<void>;
  onCancel: () => void;
  saving: boolean;
}) {
  const form = useForm<MaterialInput>({
    resolver: zodResolver(materialSchema),
    defaultValues: initial
      ? pickValues(materialSchema, initial)
      : {
          categoryId: categories[0]?.id,
          name: '',
          slug: '',
          description: '',
          imageUrl: '',
          applications: [],
          featured: false,
          position: countIn(categories[0]?.id ?? 0) + 1,
          active: true,
        },
  });
  const { register, control, formState: { errors } } = form;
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
      <Field label="Categoria" htmlFor="categoryId" error={errors.categoryId?.message}>
        <Select id="categoryId" {...register('categoryId', { valueAsNumber: true })}>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </Select>
      </Field>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Nome" htmlFor="name" error={errors.name?.message}>
          <Input id="name" placeholder="Ex.: Preto São Gabriel" {...register('name')} />
        </Field>
        <Field label="Endereço (slug)" htmlFor="slug" error={errors.slug?.message} hint="Usado no link da página.">
          <Input id="slug" {...register('slug', { onChange: onSlugInput })} />
        </Field>
      </div>
      <Controller
        control={control}
        name="imageUrl"
        render={({ field }) => (
          <ImageField label="Foto da textura" folder="materiais" value={field.value} onChange={field.onChange} aspect="aspect-[4/3]" hint="Foto de perto da chapa, sem reflexos. Aparece ampliada no site." />
        )}
      />
      <Field label="Descrição" htmlFor="description" optional error={errors.description?.message}>
        <Textarea id="description" rows={6} {...register('description')} />
      </Field>
      <Controller
        control={control}
        name="applications"
        render={({ field }) => (
          <TagsField id="applications" label="Indicado para" value={field.value} onChange={field.onChange} placeholder="Ex.: Cozinhas, Churrasqueiras" hint="Digite e pressione Enter." />
        )}
      />
      <Controller
        control={control}
        name="featured"
        render={({ field }) => (
          <Switch id="featured" label="Destaque" description="Aparece primeiro no mostruário da página inicial." checked={field.value} onChange={field.onChange} />
        )}
      />
      <Controller
        control={control}
        name="active"
        render={({ field }) => <Switch id="active" label="Mostrar no site" checked={field.value} onChange={field.onChange} />}
      />
    </SheetForm>
  );
}

/* ── Categorias ─────────────────────────────────────────────────────────── */

function CategoriesTab({ categories, loading }: { categories?: MaterialCategory[]; loading: boolean }) {
  const [editing, setEditing] = useState<MaterialCategory | 'new' | null>(null);
  const { confirm, dialog } = useConfirm();
  const m = useResourceMutations({
    fns: materialCategoryMutations,
    invalidate: [materialKeys.all],
    noun: { created: 'Categoria criada', updated: 'Categoria salva', removed: 'Categoria excluída' },
  });
  const items = categories ?? [];

  if (loading) return <ListSkeleton rows={3} />;

  return (
    <>
      <div className="mb-6 flex justify-end">
        <Button onClick={() => setEditing('new')}>
          <Plus /> Nova categoria
        </Button>
      </div>
      <ResourceList>
        {items.map((c, i) => (
          <ResourceRow
            key={c.id}
            thumb={c.imageUrl || null}
            title={c.name}
            meta={`/materiais/${c.slug}`}
            badges={!c.active && <Badge tone="muted">Oculta</Badge>}
            onEdit={() => setEditing(c)}
            onMoveUp={i > 0 ? () => m.move(items, i, -1) : undefined}
            onMoveDown={i < items.length - 1 ? () => m.move(items, i, 1) : undefined}
            onDelete={async () => {
              if (await confirm({ title: `Excluir ${c.name}?`, description: 'Só é possível excluir categorias sem pedras.' }))
                m.remove.mutate(c.id);
            }}
          />
        ))}
      </ResourceList>

      <Sheet open={!!editing} onClose={() => setEditing(null)} title={editing === 'new' ? 'Nova categoria' : 'Editar categoria'}>
        {editing && (
          <CategoryForm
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

function CategoryForm({
  initial,
  nextPosition,
  onSave,
  onCancel,
  saving,
}: {
  initial: MaterialCategory | null;
  nextPosition: number;
  onSave: (values: MaterialCategoryInput) => Promise<void>;
  onCancel: () => void;
  saving: boolean;
}) {
  const form = useForm<MaterialCategoryInput>({
    resolver: zodResolver(materialCategorySchema),
    defaultValues: initial
      ? pickValues(materialCategorySchema, initial)
      : { slug: '', name: '', summary: '', description: '', imageUrl: '', position: nextPosition, active: true },
  });
  const { register, control, formState: { errors } } = form;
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
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Nome (plural)" htmlFor="name" error={errors.name?.message} hint="Ex.: Granitos">
          <Input id="name" {...register('name')} />
        </Field>
        <Field label="Endereço (slug)" htmlFor="slug" error={errors.slug?.message}>
          <Input id="slug" {...register('slug', { onChange: onSlugInput })} />
        </Field>
      </div>
      <Controller
        control={control}
        name="imageUrl"
        render={({ field }) => (
          <ImageField label="Imagem do card" folder="materiais" value={field.value} onChange={field.onChange} aspect="aspect-[3/4] max-w-xs" />
        )}
      />
      <Field label="Resumo" htmlFor="summary" optional hint="Aparece no card da página Materiais.">
        <Textarea id="summary" rows={3} {...register('summary')} />
      </Field>
      <Field label="Introdução" htmlFor="description" optional hint="Aparece no topo da página da categoria.">
        <Textarea id="description" rows={3} {...register('description')} />
      </Field>
      <Controller
        control={control}
        name="active"
        render={({ field }) => <Switch id="active" label="Mostrar no site" checked={field.value} onChange={field.onChange} />}
      />
    </SheetForm>
  );
}
