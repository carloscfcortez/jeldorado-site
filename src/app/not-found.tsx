import Link from 'next/link';
import { buttonClass } from '@/components/ui/button';

export default function NotFound() {
  return (
    <main className="grid min-h-dvh place-items-center px-6 text-center">
      <div>
        <p className="text-sm text-stone">Erro 404</p>
        <h1 className="mt-3 text-title">Página não encontrada</h1>
        <p className="mt-4 text-stone">O endereço pode ter mudado ou o conteúdo foi removido.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/" className={buttonClass()}>
            Ir para o início
          </Link>
          <Link href="/trabalhos" className={buttonClass({ variant: 'outline' })}>
            Ver trabalhos
          </Link>
        </div>
      </div>
    </main>
  );
}
