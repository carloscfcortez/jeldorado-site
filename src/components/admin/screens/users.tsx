'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { KeyRound, Plus } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Field, Input } from '@/components/ui/field';
import { getErrorMessage } from '@/lib/api';
import { createUserSchema, type CreateUserInput } from '@/lib/validations';
import { meQueryOptions } from '@/queries/auth';
import { adminUsersQueryOptions, createUser, deleteUser, updateUser, userKeys } from '@/queries/users';
import type { AdminUser } from '@/types';
import { useConfirm } from '../confirm';
import { formatDateTime } from '../lead-status';
import { SaveFooter } from '../form-kit';
import { Sheet, SheetForm } from '../sheet';
import { Badge, ListSkeleton, PageTitle } from '../ui';
import { handleFormError } from '../use-resource';

const passwordSchema = z
  .object({
    password: z.string().min(8, 'Mínimo de 8 caracteres').max(200),
    confirm: z.string(),
  })
  .refine((v) => v.password === v.confirm, { path: ['confirm'], message: 'As senhas não conferem' });

export function UsersScreen() {
  const queryClient = useQueryClient();
  const users = useQuery(adminUsersQueryOptions());
  const me = useQuery(meQueryOptions());
  const [sheet, setSheet] = useState<{ mode: 'new' } | { mode: 'password'; user: AdminUser } | null>(null);
  const { confirm, dialog } = useConfirm();
  const refresh = () => queryClient.invalidateQueries({ queryKey: userKeys.all });

  const remove = useMutation({
    mutationFn: deleteUser,
    onSuccess: async () => {
      toast.success('Usuário removido');
      await refresh();
    },
    onError: (e) => toast.error(getErrorMessage(e)),
  });

  return (
    <>
      <PageTitle
        title="Usuários"
        description="Pessoas com acesso a este painel."
        actions={
          <Button onClick={() => setSheet({ mode: 'new' })}>
            <Plus /> Novo usuário
          </Button>
        }
      />

      {users.isPending ? (
        <ListSkeleton rows={2} />
      ) : (
        <ul className="divide-y divide-line overflow-hidden rounded-[4px] border border-line bg-paper">
          {(users.data ?? []).map((u) => {
            const isMe = u.id === me.data?.userId;
            return (
              <li key={u.id} className="flex flex-wrap items-center gap-4 p-4">
                <span className="grid size-10 place-items-center rounded-full bg-carrara font-medium">{u.name.charAt(0).toUpperCase()}</span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-2 font-medium">
                    {u.name} {isMe && <Badge>Você</Badge>}
                  </span>
                  <span className="block text-sm text-stone">
                    {u.email}
                    {u.lastLoginAt ? ` — último acesso ${formatDateTime(u.lastLoginAt)}` : ' — nunca acessou'}
                  </span>
                </span>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" onClick={() => setSheet({ mode: 'password', user: u })}>
                    <KeyRound /> {isMe ? 'Trocar minha senha' : 'Redefinir senha'}
                  </Button>
                  {!isMe && (
                    <Button
                      size="sm"
                      variant="ghost"
                      className="text-danger hover:bg-danger/10"
                      onClick={async () => {
                        if (await confirm({ title: `Remover ${u.name}?`, description: 'O acesso ao painel é encerrado imediatamente.', confirmLabel: 'Remover' }))
                          remove.mutate(u.id);
                      }}
                    >
                      Remover
                    </Button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <Sheet
        open={!!sheet}
        onClose={() => setSheet(null)}
        size="md"
        title={sheet?.mode === 'password' ? `Nova senha para ${sheet.user.name}` : 'Novo usuário'}
      >
        {sheet?.mode === 'new' && <NewUserForm onDone={() => { setSheet(null); refresh(); }} onCancel={() => setSheet(null)} />}
        {sheet?.mode === 'password' && <PasswordForm user={sheet.user} onDone={() => setSheet(null)} onCancel={() => setSheet(null)} />}
      </Sheet>
      {dialog}
    </>
  );
}

function NewUserForm({ onDone, onCancel }: { onDone: () => void; onCancel: () => void }) {
  const form = useForm<CreateUserInput>({ resolver: zodResolver(createUserSchema), defaultValues: { name: '', email: '', password: '' } });
  const { register, formState: { errors } } = form;
  const mutation = useMutation({
    mutationFn: createUser,
    onSuccess: () => {
      toast.success('Usuário criado. Envie a senha para a pessoa por um canal seguro.');
      onDone();
    },
    onError: (e) => handleFormError(e, form.setError),
  });

  return (
    <SheetForm onSubmit={form.handleSubmit((v) => mutation.mutate(v))} footer={<SaveFooter onCancel={onCancel} saving={mutation.isPending} label="Criar usuário" />}>
      <Field label="Nome" htmlFor="name" error={errors.name?.message}>
        <Input id="name" {...register('name')} />
      </Field>
      <Field label="E-mail" htmlFor="email" error={errors.email?.message}>
        <Input id="email" type="email" autoComplete="off" {...register('email')} />
      </Field>
      <Field label="Senha inicial" htmlFor="password" error={errors.password?.message} hint="Mínimo de 8 caracteres.">
        <Input id="password" type="password" autoComplete="new-password" {...register('password')} />
      </Field>
    </SheetForm>
  );
}

function PasswordForm({ user, onDone, onCancel }: { user: AdminUser; onDone: () => void; onCancel: () => void }) {
  const form = useForm<z.infer<typeof passwordSchema>>({ resolver: zodResolver(passwordSchema), defaultValues: { password: '', confirm: '' } });
  const { register, formState: { errors } } = form;
  const mutation = useMutation({
    mutationFn: updateUser,
    onSuccess: () => {
      toast.success('Senha alterada');
      onDone();
    },
    onError: (e) => toast.error(getErrorMessage(e)),
  });

  return (
    <SheetForm
      onSubmit={form.handleSubmit(({ password }) => mutation.mutate({ id: user.id, input: { password } }))}
      footer={<SaveFooter onCancel={onCancel} saving={mutation.isPending} label="Salvar senha" />}
    >
      <Field label="Nova senha" htmlFor="password" error={errors.password?.message}>
        <Input id="password" type="password" autoComplete="new-password" {...register('password')} />
      </Field>
      <Field label="Confirme a senha" htmlFor="confirm" error={errors.confirm?.message}>
        <Input id="confirm" type="password" autoComplete="new-password" {...register('confirm')} />
      </Field>
    </SheetForm>
  );
}
