import { ChevronRight } from 'lucide-react';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

type Crumb = { href?: string; label: string };

export function PageHeader({
  title,
  intro,
  crumbs = [],
  italic = false,
  children,
  className,
}: {
  title: string;
  intro?: ReactNode;
  crumbs?: Crumb[];
  italic?: boolean;
  children?: ReactNode;
  className?: string;
}) {
  const trail: Crumb[] = [{ href: '/', label: 'Início' }, ...crumbs];
  return (
    <header className={cn('border-b border-line pt-12 pb-12 lg:pt-16 lg:pb-16', className)}>
      <div className="container-site">
        <nav aria-label="Você está em">
          <ol className="flex flex-wrap items-center gap-1 text-sm text-stone">
            {trail.map((c, i) => (
              <li key={i} className="flex items-center gap-1">
                {i > 0 && <ChevronRight className="size-3.5 text-stone-light" aria-hidden />}
                {c.href && i < trail.length - 1 ? (
                  <Link href={c.href} className="hover:text-ink">
                    {c.label}
                  </Link>
                ) : (
                  <span aria-current={i === trail.length - 1 ? 'page' : undefined}>{c.label}</span>
                )}
              </li>
            ))}
          </ol>
        </nav>
        <h1 className={cn('mt-6 text-display', italic && 'italic')}>{title}</h1>
        {intro && <div className="mt-5 max-w-2xl text-lg text-stone">{intro}</div>}
        {children}
      </div>
    </header>
  );
}
