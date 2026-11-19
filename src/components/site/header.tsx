'use client';

import { Menu, Phone, X } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { ButtonAnchor, ButtonLink } from '@/components/ui/button';
import { WhatsAppIcon } from '@/components/ui/icons';
import { cn } from '@/lib/utils';
import type { OpeningHoursDay } from '@/types';
import { isActive, NAV_ITEMS } from './nav';
import { OpenStatusBadge } from './open-status';

type HeaderProps = {
  companyName: string;
  phone: string;
  phoneHref: string;
  whatsappHref: string;
  openingHours: OpeningHoursDay[];
};

export function SiteHeader({ companyName, phone, phoneHref, whatsappHref, openingHours }: HeaderProps) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  // Na home o header começa transparente sobre o banner.
  const overHero = pathname === '/' && !scrolled && !menuOpen;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Fecha o menu ao navegar.
  useEffect(() => setMenuOpen(false), [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setMenuOpen(false);
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [menuOpen]);

  return (
    <>
      <a
        href="#conteudo"
        className="fixed top-2 left-2 z-[60] -translate-y-20 rounded-[3px] bg-gold px-4 py-2 text-sm font-medium text-ink focus:translate-y-0"
      >
        Pular para o conteúdo
      </a>

      <header
        className={cn(
          'fixed inset-x-0 top-0 z-50 transition-[background-color,border-color,color] duration-300',
          menuOpen
            ? 'border-b border-transparent bg-ink text-white'
            : overHero
              ? 'border-b border-transparent bg-transparent text-white'
              : 'border-b border-line bg-paper/95 text-ink backdrop-blur supports-[backdrop-filter]:bg-paper/85',
        )}
      >
        <div className="container-site flex h-18 items-center justify-between gap-6 lg:h-20">
          <Link href="/" className="flex shrink-0 items-center gap-3" aria-label={`${companyName} — início`}>
            <Image src="/images/logo.png" alt="" width={44} height={44} priority className="size-10 lg:size-11" />
            <span className="hidden font-serif text-[1.05rem] leading-tight sm:block">
              J. Eldorado
              <span className={cn('block font-sans text-xs tracking-wide', overHero || menuOpen ? 'text-white/70' : 'text-stone')}>
                Marmoraria e Granitos
              </span>
            </span>
          </Link>

          <nav aria-label="Principal" className="hidden lg:block">
            <ul className="flex items-center gap-1">
              {NAV_ITEMS.map((item) => {
                const active = isActive(pathname, item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={active ? 'page' : undefined}
                      className={cn(
                        'relative rounded-[3px] px-3.5 py-2 text-[0.9375rem] transition-colors',
                        overHero ? 'hover:bg-white/10' : 'hover:bg-ink/[0.04]',
                        active &&
                          'after:absolute after:inset-x-3.5 after:-bottom-0.5 after:h-px after:bg-gold-deep',
                        active && overHero && 'after:bg-gold',
                      )}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="flex items-center gap-2">
            {whatsappHref && (
              <ButtonAnchor
                href={whatsappHref}
                target="_blank"
                rel="noopener"
                variant={overHero ? 'outline-light' : 'outline'}
                size="sm"
                className="hidden sm:inline-flex"
              >
                <WhatsAppIcon />
                WhatsApp
              </ButtonAnchor>
            )}
            <ButtonLink href="/contato" size="sm" className="hidden sm:inline-flex">
              Pedir orçamento
            </ButtonLink>
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-expanded={menuOpen}
              aria-controls="menu-mobile"
              aria-label={menuOpen ? 'Fechar menu' : 'Abrir menu'}
              className="-mr-2 grid size-11 place-items-center rounded-[3px] lg:hidden"
            >
              {menuOpen ? <X className="size-6" /> : <Menu className="size-6" />}
            </button>
          </div>
        </div>
      </header>

      {/* Menu mobile em tela cheia */}
      <div
        id="menu-mobile"
        hidden={!menuOpen}
        className="fixed inset-0 z-40 overflow-y-auto bg-ink pt-18 text-white lg:hidden"
      >
        <nav aria-label="Menu" className="container-site flex min-h-full flex-col py-8">
          <ul className="space-y-1">
            {NAV_ITEMS.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={isActive(pathname, item.href) ? 'page' : undefined}
                  className="block py-2.5 font-serif text-3xl aria-[current=page]:text-gold"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>

          <div className="mt-auto space-y-4 border-t border-white/15 pt-8">
            <OpenStatusBadge hours={openingHours} tone="light" className="text-white/80" />
            <div className="grid gap-3 sm:grid-cols-2">
              <ButtonLink href="/contato" size="lg">
                Pedir orçamento
              </ButtonLink>
              {whatsappHref && (
                <ButtonAnchor href={whatsappHref} target="_blank" rel="noopener" variant="outline-light" size="lg">
                  <WhatsAppIcon />
                  Conversar no WhatsApp
                </ButtonAnchor>
              )}
            </div>
            {phoneHref && (
              <a href={phoneHref} className="inline-flex items-center gap-2 text-white/80">
                <Phone className="size-4" /> {phone}
              </a>
            )}
          </div>
        </nav>
      </div>
    </>
  );
}
