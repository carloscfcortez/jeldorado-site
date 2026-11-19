import type { Metadata } from 'next';
import { Suspense } from 'react';
import { LoginForm } from '@/components/admin/screens/login-form';

export const metadata: Metadata = { title: 'Entrar' };

export default function LoginPage() {
  return (
    <main className="grid min-h-dvh place-items-center bg-carrara px-4 py-12">
      <Suspense>
        <LoginForm />
      </Suspense>
    </main>
  );
}
