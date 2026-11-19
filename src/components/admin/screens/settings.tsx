'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Trash2 } from 'lucide-react';
import { useEffect } from 'react';
import { useFieldArray, useForm, type UseFormReturn } from 'react-hook-form';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Field, Input, Textarea } from '@/components/ui/field';
import { Spinner } from '@/components/ui/spinner';
import { cn, WEEKDAYS, whatsappUrl } from '@/lib/utils';
import { settingsSchema, type SettingsInput } from '@/lib/validations';
import { adminSettingsQueryOptions, settingsKeys, updateSettings } from '@/queries/settings';
import { numberOrNull, pickValues } from '../form-kit';
import { FormSection, ListSkeleton, PageTitle } from '../ui';
import { handleFormError } from '../use-resource';

const DAY_ORDER = [1, 2, 3, 4, 5, 6, 0];

export function SettingsScreen() {
  const query = useQuery(adminSettingsQueryOptions());
  if (query.isPending) return <ListSkeleton rows={6} />;
  if (!query.data) return null;
  return <SettingsForm initial={pickValues(settingsSchema, query.data) as SettingsInput} />;
}

function SettingsForm({ initial }: { initial: SettingsInput }) {
  const queryClient = useQueryClient();
  const form = useForm<SettingsInput>({ resolver: zodResolver(settingsSchema), defaultValues: normalize(initial) });
  const { register, handleSubmit, formState, watch } = form;
  const errors = formState.errors;

  const mutation = useMutation({
    mutationFn: updateSettings,
    onSuccess: async (saved) => {
      toast.success('Configurações salvas. O site é atualizado na próxima visita.');
      form.reset(normalize(pickValues(settingsSchema, saved) as SettingsInput));
      await queryClient.invalidateQueries({ queryKey: settingsKeys.all });
    },
    onError: (e) => handleFormError(e, form.setError),
  });

  // Aviso ao sair com alterações não salvas
  useEffect(() => {
    if (!formState.isDirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [formState.isDirty]);

  const testLink = whatsappUrl(watch('whatsapp'), watch('whatsappMessage'));

  return (
    <form onSubmit={handleSubmit((values) => mutation.mutate(values))} noValidate className="space-y-6 pb-24">
      <PageTitle title="Configurações" description="Dados da empresa usados no cabeçalho, rodapé, página de contato e no Google." />

      <FormSection title="Empresa">
        <Field label="Nome da empresa" htmlFor="companyName" error={errors.companyName?.message}>
          <Input id="companyName" {...register('companyName')} />
        </Field>
        <Field label="Slogan" htmlFor="tagline" optional>
          <Input id="tagline" {...register('tagline')} />
        </Field>
        <Field label="Descrição para o Google" htmlFor="seoDescription" optional hint="Até ~160 caracteres. Aparece nos resultados de busca.">
          <Textarea id="seoDescription" rows={3} {...register('seoDescription')} />
        </Field>
      </FormSection>

      <FormSection title="Contato">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Telefone" htmlFor="phone" optional>
            <Input id="phone" placeholder="(65) 99999-9999" {...register('phone')} />
          </Field>
          <Field label="E-mail" htmlFor="email" optional error={errors.email?.message}>
            <Input id="email" type="email" {...register('email')} />
          </Field>
          <Field
            label="WhatsApp (só números)"
            htmlFor="whatsapp"
            optional
            error={errors.whatsapp?.message}
            hint={testLink ? <a href={testLink} target="_blank" rel="noopener" className="link">Testar link</a> : 'Com DDI e DDD, ex.: 5565993302173'}
          >
            <Input id="whatsapp" inputMode="numeric" {...register('whatsapp')} />
          </Field>
          <Field label="Mensagem inicial do WhatsApp" htmlFor="whatsappMessage" optional>
            <Input id="whatsappMessage" {...register('whatsappMessage')} />
          </Field>
          <Field label="Instagram" htmlFor="instagramUrl" optional error={errors.instagramUrl?.message}>
            <Input id="instagramUrl" placeholder="https://www.instagram.com/…" {...register('instagramUrl')} />
          </Field>
          <Field label="Facebook" htmlFor="facebookUrl" optional error={errors.facebookUrl?.message}>
            <Input id="facebookUrl" placeholder="https://www.facebook.com/…" {...register('facebookUrl')} />
          </Field>
        </div>
      </FormSection>

      <FormSection title="Endereço">
        <div className="grid gap-5 sm:grid-cols-6">
          <Field label="Rua e número" htmlFor="addressStreet" className="sm:col-span-4">
            <Input id="addressStreet" {...register('addressStreet')} />
          </Field>
          <Field label="Bairro" htmlFor="addressDistrict" className="sm:col-span-2">
            <Input id="addressDistrict" {...register('addressDistrict')} />
          </Field>
          <Field label="Cidade" htmlFor="addressCity" className="sm:col-span-3">
            <Input id="addressCity" {...register('addressCity')} />
          </Field>
          <Field label="UF" htmlFor="addressState" className="sm:col-span-1" error={errors.addressState?.message}>
            <Input id="addressState" maxLength={2} {...register('addressState')} />
          </Field>
          <Field label="CEP" htmlFor="addressZip" className="sm:col-span-2">
            <Input id="addressZip" {...register('addressZip')} />
          </Field>
          <Field label="Área atendida" htmlFor="serviceArea" optional className="sm:col-span-6" hint="Ex.: Cuiabá, Várzea Grande e região">
            <Input id="serviceArea" {...register('serviceArea')} />
          </Field>
          <Field label="Link do Google Maps" htmlFor="mapsUrl" optional className="sm:col-span-6" error={errors.mapsUrl?.message} hint="Usado no botão “Como chegar”.">
            <Input id="mapsUrl" {...register('mapsUrl')} />
          </Field>
          <Field
            label="Mapa incorporado (URL do iframe)"
            htmlFor="mapsEmbedUrl"
            optional
            className="sm:col-span-6"
            error={errors.mapsEmbedUrl?.message}
            hint="No Google Maps: Compartilhar → Incorporar um mapa → copie só o endereço que está em src=&quot;…&quot;."
          >
            <Input id="mapsEmbedUrl" {...register('mapsEmbedUrl')} />
          </Field>
        </div>
      </FormSection>

      <FormSection title="Horário de atendimento" description="Usado no “Aberto agora”, no rodapé e no Google.">
        <OpeningHoursEditor form={form} />
      </FormSection>

      <FormSection title="Avaliações no Google">
        <div className="grid gap-5 sm:grid-cols-3">
          <Field label="Nota média" htmlFor="googleRating" optional error={errors.googleRating?.message}>
            <Input id="googleRating" type="number" step="0.1" min="0" max="5" {...register('googleRating', { setValueAs: numberOrNull })} />
          </Field>
          <Field label="Nº de avaliações" htmlFor="googleReviewsCount" optional>
            <Input id="googleReviewsCount" type="number" min="0" {...register('googleReviewsCount', { setValueAs: numberOrNull })} />
          </Field>
          <Field label="Link das avaliações" htmlFor="googleReviewsUrl" optional error={errors.googleReviewsUrl?.message}>
            <Input id="googleReviewsUrl" {...register('googleReviewsUrl')} />
          </Field>
        </div>
      </FormSection>

      <FormSection title="Destaques" description="Até 4 itens curtos exibidos logo abaixo do banner da home.">
        <HighlightsEditor form={form} />
      </FormSection>

      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-paper/95 backdrop-blur lg:left-64">
        <div className="mx-auto flex max-w-5xl items-center justify-end gap-3 px-4 py-3 sm:px-8 lg:px-10">
          {formState.isDirty && <span className="text-sm text-stone">Alterações não salvas</span>}
          <Button variant="ghost" onClick={() => form.reset()} disabled={!formState.isDirty || mutation.isPending}>
            Descartar
          </Button>
          <Button type="submit" disabled={!formState.isDirty || mutation.isPending}>
            {mutation.isPending && <Spinner />} Salvar configurações
          </Button>
        </div>
      </div>
    </form>
  );
}

/** Garante os 7 dias na ordem 0–6, mesmo que o banco tenha dados incompletos. */
function normalize(values: SettingsInput): SettingsInput {
  const days = [0, 1, 2, 3, 4, 5, 6].map(
    (day) =>
      values.openingHours?.find((d) => d.day === day) ?? {
        day,
        closed: true,
        open1: '',
        close1: '',
        open2: '',
        close2: '',
      },
  );
  return { ...values, openingHours: days, highlights: values.highlights ?? [] };
}

function OpeningHoursEditor({ form }: { form: UseFormReturn<SettingsInput> }) {
  const { register, watch } = form;
  const hours = watch('openingHours');

  return (
    <div className="divide-y divide-line">
      {DAY_ORDER.map((day) => {
        const closed = hours[day]?.closed;
        return (
          <div key={day} className="grid items-center gap-3 py-3 sm:grid-cols-[7rem_auto_1fr]">
            <span className="text-sm font-medium">{WEEKDAYS[day]}</span>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" className="size-4 accent-ink" {...register(`openingHours.${day}.closed`)} />
              Fechado
            </label>
            <div className={cn('flex flex-wrap items-center gap-2 text-sm', closed && 'pointer-events-none opacity-40')}>
              <Input type="time" aria-label={`${WEEKDAYS[day]}: abre`} className="h-9 w-28" readOnly={closed} tabIndex={closed ? -1 : undefined} {...register(`openingHours.${day}.open1`)} />
              <span>às</span>
              <Input type="time" aria-label={`${WEEKDAYS[day]}: fecha`} className="h-9 w-28" readOnly={closed} tabIndex={closed ? -1 : undefined} {...register(`openingHours.${day}.close1`)} />
              <span className="px-1 text-stone">e</span>
              <Input type="time" aria-label={`${WEEKDAYS[day]}: reabre`} className="h-9 w-28" readOnly={closed} tabIndex={closed ? -1 : undefined} {...register(`openingHours.${day}.open2`)} />
              <span>às</span>
              <Input type="time" aria-label={`${WEEKDAYS[day]}: fecha (2º turno)`} className="h-9 w-28" readOnly={closed} tabIndex={closed ? -1 : undefined} {...register(`openingHours.${day}.close2`)} />
            </div>
          </div>
        );
      })}
      <p className="pt-3 text-sm text-stone">Deixe o segundo turno em branco se não houver pausa para almoço.</p>
    </div>
  );
}

function HighlightsEditor({ form }: { form: UseFormReturn<SettingsInput> }) {
  const { fields, append, remove } = useFieldArray({ control: form.control, name: 'highlights' });
  const errors = form.formState.errors.highlights;

  return (
    <div className="space-y-3">
      {fields.map((field, i) => (
        <div key={field.id} className="flex items-start gap-3">
          <Field label="Destaque" htmlFor={`hl-value-${i}`} className="w-36" error={errors?.[i]?.value?.message}>
            <Input id={`hl-value-${i}`} placeholder="13+" {...form.register(`highlights.${i}.value`)} />
          </Field>
          <Field label="Descrição" htmlFor={`hl-label-${i}`} className="flex-1" error={errors?.[i]?.label?.message}>
            <Input id={`hl-label-${i}`} placeholder="anos de mercado" {...form.register(`highlights.${i}.label`)} />
          </Field>
          <button type="button" onClick={() => remove(i)} aria-label="Remover destaque" className="mt-7 grid size-11 place-items-center rounded-[3px] text-stone hover:bg-danger/10 hover:text-danger">
            <Trash2 className="size-4" />
          </button>
        </div>
      ))}
      {fields.length < 4 && (
        <Button variant="outline" size="sm" onClick={() => append({ value: '', label: '' })}>
          <Plus /> Adicionar destaque
        </Button>
      )}
    </div>
  );
}
