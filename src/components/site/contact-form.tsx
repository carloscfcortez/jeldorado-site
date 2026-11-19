'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery } from '@tanstack/react-query';
import { CheckCircle2 } from 'lucide-react';
import { useEffect, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { Button, ButtonAnchor } from '@/components/ui/button';
import { Field, Input, Select, Textarea } from '@/components/ui/field';
import { WhatsAppIcon } from '@/components/ui/icons';
import { Spinner } from '@/components/ui/spinner';
import { getErrorMessage, getFieldErrors } from '@/lib/api';
import { maskPhone, whatsappUrl } from '@/lib/utils';
import { leadSchema, type LeadInput } from '@/lib/validations';
import { createLead } from '@/queries/leads';
import { materialsQueryOptions } from '@/queries/materials';
import type { MaterialWithCategory, WorkCategory } from '@/types';

type Props = {
  whatsapp: string;
  initialMaterials: MaterialWithCategory[];
  projectTypes: Pick<WorkCategory, 'id' | 'name'>[];
};

const EMPTY: LeadInput = {
  name: '',
  phone: '',
  email: '',
  projectType: '',
  materialInterest: '',
  message: '',
  website: '',
};

export function ContactForm({ whatsapp, initialMaterials, projectTypes }: Props) {
  const materials = useQuery({ ...materialsQueryOptions(), initialData: initialMaterials });

  const form = useForm<LeadInput>({ resolver: zodResolver(leadSchema), defaultValues: EMPTY });
  const { register, handleSubmit, setValue, setError, formState, watch } = form;
  const errors = formState.errors;

  const mutation = useMutation({
    mutationFn: createLead,
    onError: (error) => {
      for (const [field, messages] of Object.entries(getFieldErrors(error))) {
        if (messages?.[0]) setError(field as keyof LeadInput, { message: messages[0] });
      }
    },
  });

  // Pré-preenche a partir de links como /contato?material=Carrara&projeto=Bancadas
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const material = params.get('material');
    const projeto = params.get('projeto');
    if (material) setValue('materialInterest', material);
    if (projeto) setValue('projectType', projeto);
  }, [setValue]);

  const selectedMaterial = watch('materialInterest');
  const selectedProject = watch('projectType');

  const groups = useMemo(() => {
    const map = new Map<string, string[]>();
    for (const m of materials.data) {
      const label = m.category.name;
      const singular = label.replace(/s$/i, '');
      map.set(label, [...(map.get(label) ?? []), `${singular} ${m.name}`]);
    }
    return [...map.entries()];
  }, [materials.data]);

  const knownMaterial = groups.some(([, names]) => names.includes(selectedMaterial));
  const knownProject = projectTypes.some((p) => p.name === selectedProject);

  if (mutation.isSuccess) {
    const values = form.getValues();
    const summary = [
      `Olá! Acabei de enviar um pedido de orçamento pelo site.`,
      values.projectType && `Projeto: ${values.projectType}.`,
      values.materialInterest && `Material: ${values.materialInterest}.`,
    ]
      .filter(Boolean)
      .join(' ');
    const link = whatsappUrl(whatsapp, summary);

    return (
      <div className="border border-line p-8 sm:p-10" role="status">
        <CheckCircle2 className="size-10 text-ubatuba" aria-hidden />
        <h2 className="mt-5 text-3xl">Pedido enviado</h2>
        <p className="mt-3 max-w-md text-stone">
          Obrigado, {values.name.split(' ')[0]}! Recebemos suas informações e vamos retornar pelo telefone{' '}
          {values.phone}.
        </p>
        {link && (
          <>
            <p className="mt-6 text-sm text-stone">Quer agilizar? Envie fotos ou medidas pelo WhatsApp.</p>
            <ButtonAnchor href={link} target="_blank" rel="noopener" className="mt-3">
              <WhatsAppIcon /> Continuar no WhatsApp
            </ButtonAnchor>
          </>
        )}
        <Button
          variant="ghost"
          className="mt-3 sm:ml-2"
          onClick={() => {
            form.reset(EMPTY);
            mutation.reset();
          }}
        >
          Enviar outro pedido
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit((values) => mutation.mutate(values))} noValidate className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Nome" htmlFor="name" error={errors.name?.message} className="sm:col-span-2">
          <Input
            id="name"
            autoComplete="name"
            aria-invalid={!!errors.name}
            aria-describedby={errors.name ? 'name-error' : undefined}
            {...register('name')}
          />
        </Field>

        <Field label="Telefone / WhatsApp" htmlFor="phone" error={errors.phone?.message}>
          <Input
            id="phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder="(65) 99999-9999"
            aria-invalid={!!errors.phone}
            aria-describedby={errors.phone ? 'phone-error' : undefined}
            {...register('phone', { onChange: (e) => setValue('phone', maskPhone(e.target.value)) })}
          />
        </Field>

        <Field label="E-mail" htmlFor="email" optional error={errors.email?.message}>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            aria-invalid={!!errors.email}
            {...register('email')}
          />
        </Field>

        <Field label="Tipo de projeto" htmlFor="projectType" optional>
          <Select id="projectType" {...register('projectType')}>
            <option value="">Selecione</option>
            {!knownProject && selectedProject && <option value={selectedProject}>{selectedProject}</option>}
            {projectTypes.map((p) => (
              <option key={p.id} value={p.name}>
                {p.name}
              </option>
            ))}
            <option value="Pisos e revestimentos">Pisos e revestimentos</option>
            <option value="Outro">Outro</option>
          </Select>
        </Field>

        <Field label="Material de interesse" htmlFor="materialInterest" optional>
          <Select id="materialInterest" {...register('materialInterest')}>
            <option value="">Ainda não sei</option>
            {!knownMaterial && selectedMaterial && <option value={selectedMaterial}>{selectedMaterial}</option>}
            {groups.map(([group, names]) => (
              <optgroup key={group} label={group}>
                {names.map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </optgroup>
            ))}
          </Select>
        </Field>

        <Field
          label="Conte sobre o projeto"
          htmlFor="message"
          optional
          hint="Ambiente, medidas aproximadas, prazo… o que você já souber."
          className="sm:col-span-2"
          error={errors.message?.message}
        >
          <Textarea id="message" rows={5} {...register('message')} />
        </Field>
      </div>

      {/* Honeypot: invisível para pessoas */}
      <div aria-hidden className="absolute -left-[9999px] h-0 overflow-hidden">
        <label htmlFor="website">Não preencha este campo</label>
        <input id="website" tabIndex={-1} autoComplete="off" {...register('website')} />
      </div>

      {mutation.isError && !Object.keys(getFieldErrors(mutation.error)).length && (
        <p role="alert" className="text-sm text-danger">
          {getErrorMessage(mutation.error, 'Não foi possível enviar. Tente novamente ou chame no WhatsApp.')}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-4 pt-1">
        <Button type="submit" size="lg" disabled={mutation.isPending}>
          {mutation.isPending && <Spinner />}
          {mutation.isPending ? 'Enviando…' : 'Enviar pedido de orçamento'}
        </Button>
        <p className="text-sm text-stone">Sem compromisso. Seus dados só são usados para o retorno.</p>
      </div>
    </form>
  );
}
