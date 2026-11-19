'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Field, Input } from '@/components/ui/field';
import { Spinner } from '@/components/ui/spinner';
import { getErrorMessage } from '@/lib/api';
import { loginSchema, type LoginInput } from '@/lib/validations';
import { login } from '@/queries/auth';

export function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const next = params.get('next');
  const target = next?.startsWith('/admin') ? next : '/admin';

  const { register, handleSubmit, formState } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const mutation = useMutation({
    mutationFn: login,
    onSuccess: () => {
      router.replace(target);
      router.refresh();
    },
  });

  return (
    <div className="w-full max-w-sm">
      <div className="mb-8 flex flex-col items-center text-center">
        <Image src="/images/logo.png" alt="" width={56} height={56} />
        <h1 className="mt-4 font-sans text-xl font-semibold">Painel J. Eldorado</h1>
        <p className="mt-1 text-sm text-stone">Entre para gerenciar o conteúdo do site.</p>
      </div>

      <form
        onSubmit={handleSubmit((values) => mutation.mutate(values))}
        noValidate
        className="space-y-5 rounded-[4px] border border-line bg-paper p-6 shadow-sm"
      >
        <Field label="E-mail" htmlFor="email" error={formState.errors.email?.message}>
          <Input id="email" type="email" autoComplete="username" autoFocus {...register('email')} />
        </Field>
        <Field label="Senha" htmlFor="password" error={formState.errors.password?.message}>
          <Input id="password" type="password" autoComplete="current-password" {...register('password')} />
        </Field>

        {mutation.isError && (
          <p role="alert" className="rounded-[3px] bg-danger/10 px-3 py-2 text-sm text-danger">
            {getErrorMessage(mutation.error)}
          </p>
        )}

        <Button type="submit" className="w-full" disabled={mutation.isPending || mutation.isSuccess}>
          {(mutation.isPending || mutation.isSuccess) && <Spinner />}
          Entrar
        </Button>
      </form>

      <p className="mt-6 text-center text-sm">
        <Link href="/" className="text-stone hover:text-ink">
          Voltar para o site
        </Link>
      </p>
    </div>
  );
}
