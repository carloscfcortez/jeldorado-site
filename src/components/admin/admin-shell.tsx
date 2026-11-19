'use client';

import { useMutation, useQuery } from '@tanstack/react-query';
import {
  ExternalLink,
  GalleryHorizontalEnd,
  Gem,
  Hammer,
  Inbox,
  LayoutDashboard,
  LayoutTemplate,
  LogOut,
  Menu,
  MessageSquareQuote,
  Settings,
  Users,
  X,
} from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState, type ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { logout } from '@/queries/auth';
import { dashboardStatsQueryOptions } from '@/queries/stats';
import type { SessionUser } from '@/types';

const NAV = [
  { href: '/admin', label: 'Painel', icon: LayoutDashboard },
  { href: '/admin/orcamentos', label: 'Orçamentos', icon: Inbox, badge: 'leads' as const },
  { href: '/admin/banner', label: 'Banner da home', icon: GalleryHorizontalEnd },
  { href: '/admin/secoes', label: 'Textos e seções', icon: LayoutTemplate },
  { href: '/admin/materiais', label: 'Materiais', icon: Gem },
  { href: '/admin/trabalhos', label: 'Trabalhos', icon: Hammer },
  { href: '/admin/depoimentos', label: 'Depoimentos', icon: MessageSquareQuote },
  { href: '/admin/configuracoes', label: 'Configurações', icon: Settings },
  { href: '/admin/usuarios', label: 'Usuários', icon: Users },
];

export function AdminShell({ user, children }: { user: SessionUser; children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const stats = useQuery(dashboardStatsQueryOptions());
  const signOut = useMutation({
    mutationFn: logout,
    onSuccess: () => {
      router.replace('/admin/login');
      router.refresh();
    },
  });

  useEffect(() => setOpen(false), [pathname]);

  const isActive = (href: string) =>
    href === '/admin' ? pathname === '/admin' : pathname.startsWith(href);

  const nav = (
    <nav aria-label="Painel" className="flex flex-1 flex-col gap-0.5 p-3">
      {NAV.map(({ href, label, icon: Icon, badge }) => {
        const count = badge === 'leads' ? stats.data?.leads.novos : undefined;
        return (
          <Link
            key={href}
            href={href}
            aria-current={isActive(href) ? 'page' : undefined}
            className="flex items-center gap-3 rounded-[3px] px-3 py-2 text-sm text-white/70 transition-colors hover:bg-white/5 hover:text-white aria-[current=page]:bg-white/10 aria-[current=page]:text-white"
          >
            <Icon className="size-4.5 shrink-0" />
            <span className="flex-1">{label}</span>
            {!!count && (
              <span className="rounded-full bg-gold px-1.5 text-xs font-semibold text-ink" aria-label={`${count} novos`}>
                {count}
              </span>
            )}
          </Link>
        );
      })}
    </nav>
  );

  const footer = (
    <div className="border-t border-white/10 p-3">
      <a href="/" target="_blank" rel="noopener" className="flex items-center gap-3 rounded-[3px] px-3 py-2 text-sm text-white/70 hover:bg-white/5 hover:text-white">
        <ExternalLink className="size-4.5" /> Ver site
      </a>
      <div className="mt-2 flex items-center gap-3 px-3 py-2">
        <span className="grid size-8 shrink-0 place-items-center rounded-full bg-white/10 text-sm font-medium text-white">
          {user.name.charAt(0).toUpperCase()}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm text-white">{user.name}</span>
          <span className="block truncate text-xs text-white/50">{user.email}</span>
        </span>
        <button
          type="button"
          onClick={() => signOut.mutate()}
          aria-label="Sair"
          title="Sair"
          className="grid size-8 place-items-center rounded-[3px] text-white/60 hover:bg-white/10 hover:text-white"
        >
          <LogOut className="size-4" />
        </button>
      </div>
    </div>
  );

  const brand = (
    <Link href="/admin" className="flex items-center gap-3 px-6 py-5">
      <Image src="/images/logo.png" alt="" width={32} height={32} />
      <span className="text-sm leading-tight text-white">
        J. Eldorado
        <span className="block text-xs text-white/50">Painel administrativo</span>
      </span>
    </Link>
  );

  return (
    <div className="min-h-dvh bg-carrara/50 lg:grid lg:grid-cols-[16rem_1fr]">
      {/* Desktop */}
      <aside className="sticky top-0 hidden h-dvh flex-col bg-ink lg:flex">
        {brand}
        {nav}
        {footer}
      </aside>

      {/* Mobile */}
      <div className="sticky top-0 z-30 flex items-center justify-between bg-ink px-4 py-3 lg:hidden">
        <Link href="/admin" className="flex items-center gap-2 text-sm text-white">
          <Image src="/images/logo.png" alt="" width={28} height={28} /> Painel
        </Link>
        <button type="button" onClick={() => setOpen(true)} aria-label="Abrir menu" className="grid size-10 place-items-center text-white">
          <Menu className="size-5" />
        </button>
      </div>
      {open && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <button type="button" aria-label="Fechar menu" className="absolute inset-0 bg-ink/50" onClick={() => setOpen(false)} />
          <aside className="relative flex h-full w-72 flex-col bg-ink">
            <button type="button" onClick={() => setOpen(false)} aria-label="Fechar menu" className="absolute top-4 right-3 grid size-9 place-items-center text-white/70">
              <X className="size-5" />
            </button>
            {brand}
            {nav}
            {footer}
          </aside>
        </div>
      )}

      <main className={cn('min-w-0 px-4 py-8 sm:px-8 lg:px-10 lg:py-10')}>
        <div className="mx-auto max-w-5xl">{children}</div>
      </main>
    </div>
  );
}
