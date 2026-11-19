'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useQuery } from '@tanstack/react-query';
import { Plus } from 'lucide-react';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Field, Input, Select, Textarea } from '@/components/ui/field';
import { sectionSchema, type SectionInput } from '@/lib/validations';
import { adminSectionsQueryOptions, sectionKeys, sectionMutations } from '@/queries/sections';
import type { Section } from '@/types';
import { useConfirm } from '../confirm';
import { pickValues, SaveFooter } from '../form-kit';
import { ImageField } from '../image-field';
import { Sheet, SheetForm } from '../sheet';
import { Switch } from '../switch';
import { Badge, EmptyState, ListSkeleton, PageTitle, ResourceList, ResourceRow, Tabs } from '../ui';
import { handleFormError, useResourceMutations } from '../use-resource';

type Page = Section['page'];
const PAGES: { value: Page; label: string }[] = [
  { value: 'home', label: 'Página inicial' },
  { value: 'sobre', label: 'Sobre nós' },
];

const LAYOUTS = { 'image-right': 'Imagem à direita', 'image-left': 'Imagem à esquerda', centered: 'Só texto, centralizado' };

export function SectionsScreen() {
  const [page, setPage] = useState<Page>('home');
  const query = useQuery(adminSectionsQueryOptions());
  const sections = (query.data ?? []).filter((s) => s.page === page);
  const [editing, setEditing] = useState<Section | 'new' | null>(null);
  const { confirm, dialog } = useConfirm();
  const m = useResourceMutations({
    fns: sectionMutations,
    invalidate: [sectionKeys.all],
    noun: { created: 'Seção criada', updated: 'Seção salva', removed: 'Seção excluída' },
  });

  return (
    <>
      <PageTitle
        title="Textos e seções"
        description="Blocos de texto e imagem das páginas Início e Sobre. Use as setas para mudar a ordem."
        actions={
          <Button onClick={() => setEditing('new')}>
            <Plus /> Nova seção
          </Button>
        }
      />
      <Tabs value={page} onChange={setPage} items={PAGES.map((p) => ({ ...p, count: (query.data ?? []).filter((s) => s.page === p.value).length }))} />

      {query.isPending ? (
        <ListSkeleton />
      ) : sections.length === 0 ? (
        <EmptyState title="Nenhuma seção nesta página" />
      ) : (
        <ResourceList>
          {sections.map((s, i) => (
            <ResourceRow
              key={s.id}
              thumb={s.layout === 'centered' ? undefined : s.imageUrl || null}
              thumbFit={s.imageFit}
              title={s.title}
              meta={s.eyebrow ? `${s.eyebrow} — ${LAYOUTS[s.layout]}` : LAYOUTS[s.layout]}
              badges={
                <>
                  {s.anchor === 'materiais' && page === 'home' && <Badge>Mostruário</Badge>}
                  {s.anchor === 'trabalhos' && page === 'home' && <Badge>Trabalhos em destaque</Badge>}
                  {!s.active && <Badge tone="muted">Oculta</Badge>}
                </>
              }
              onEdit={() => setEditing(s)}
              onMoveUp={i > 0 ? () => m.move(sections, i, -1) : undefined}
              onMoveDown={i < sections.length - 1 ? () => m.move(sections, i, 1) : undefined}
              onDelete={async () => {
                if (await confirm({ title: 'Excluir esta seção?', description: s.title })) m.remove.mutate(s.id);
              }}
            />
          ))}
        </ResourceList>
      )}

      <Sheet open={!!editing} onClose={() => setEditing(null)} title={editing === 'new' ? 'Nova seção' : 'Editar seção'}>
        {editing && (
          <SectionForm
            key={editing === 'new' ? 'new' : editing.id}
            initial={editing === 'new' ? null : editing}
            page={page}
            nextPosition={sections.length + 1}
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

function SectionForm({
  initial,
  page,
  nextPosition,
  onSave,
  onCancel,
  saving,
}: {
  initial: Section | null;
  page: Page;
  nextPosition: number;
  onSave: (values: SectionInput) => Promise<void>;
  onCancel: () => void;
  saving: boolean;
}) {
  const form = useForm<SectionInput>({
    resolver: zodResolver(sectionSchema),
    defaultValues: initial
      ? pickValues(sectionSchema, initial)
      : {
          page,
          anchor: '',
          eyebrow: '',
          title: '',
          body: '',
          imageUrl: '',
          imageAlt: '',
          imageFit: 'cover',
          layout: 'image-right',
          tone: 'default',
          ctaLabel: '',
          ctaHref: '',
          position: nextPosition,
          active: true,
        },
  });
  const { register, control, watch, formState: { errors } } = form;
  const layout = watch('layout');
  const anchor = watch('anchor');
  const fit = watch('imageFit');
  const special = watch('page') === 'home' && (anchor === 'materiais' || anchor === 'trabalhos');

  const submit = form.handleSubmit(async (values) => {
    try {
      await onSave(values);
    } catch (e) {
      handleFormError(e, form.setError);
    }
  });

  return (
    <SheetForm onSubmit={submit} footer={<SaveFooter onCancel={onCancel} saving={saving} />}>
      {special && (
        <p className="rounded-[3px] bg-gold/15 px-4 py-3 text-sm">
          Na página inicial, esta seção mostra automaticamente{' '}
          {anchor === 'materiais' ? 'o mostruário de pedras' : 'os trabalhos em destaque'} abaixo do texto. A imagem não é usada.
        </p>
      )}
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Página" htmlFor="page">
          <Select id="page" {...register('page')}>
            {PAGES.map((p) => (
              <option key={p.value} value={p.value}>
                {p.label}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Âncora" htmlFor="anchor" optional error={errors.anchor?.message} hint="Permite links como /sobre#qualidade">
          <Input id="anchor" {...register('anchor')} />
        </Field>
      </div>
      <Field label="Linha de apoio" htmlFor="eyebrow" optional hint="Texto pequeno acima do título.">
        <Input id="eyebrow" {...register('eyebrow')} />
      </Field>
      <Field label="Título" htmlFor="title" error={errors.title?.message}>
        <Input id="title" {...register('title')} />
      </Field>
      <Field label="Texto" htmlFor="body" optional error={errors.body?.message} hint="Deixe uma linha em branco para separar parágrafos.">
        <Textarea id="body" rows={6} {...register('body')} />
      </Field>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Layout" htmlFor="layout">
          <Select id="layout" {...register('layout')}>
            {Object.entries(LAYOUTS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Fundo" htmlFor="tone">
          <Select id="tone" {...register('tone')}>
            <option value="default">Branco</option>
            <option value="muted">Cinza claro</option>
          </Select>
        </Field>
      </div>
      {layout !== 'centered' && !special && (
        <>
          <Controller
            control={control}
            name="imageUrl"
            render={({ field }) => (
              <ImageField label="Imagem" folder="secoes" value={field.value} onChange={field.onChange} fit={fit} aspect="aspect-[4/3]" error={errors.imageUrl?.message} />
            )}
          />
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Descrição da imagem" htmlFor="imageAlt" optional>
              <Input id="imageAlt" {...register('imageAlt')} />
            </Field>
            <Field label="Enquadramento" htmlFor="imageFit" hint="“Inteira” para recortes com fundo transparente.">
              <Select id="imageFit" {...register('imageFit')}>
                <option value="cover">Preencher (recorta)</option>
                <option value="contain">Inteira</option>
              </Select>
            </Field>
          </div>
        </>
      )}
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Texto do botão" htmlFor="ctaLabel" optional>
          <Input id="ctaLabel" {...register('ctaLabel')} />
        </Field>
        <Field label="Link do botão" htmlFor="ctaHref" optional error={errors.ctaHref?.message}>
          <Input id="ctaHref" placeholder="/contato" {...register('ctaHref')} />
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
