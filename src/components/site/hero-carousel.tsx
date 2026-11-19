'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';
import Image from 'next/image';
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { ButtonLink } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { HeroSlide } from '@/types';

const INTERVAL = 7000;

type Slide = Pick<HeroSlide, 'id' | 'title' | 'subtitle' | 'imageUrl' | 'imageAlt' | 'ctaLabel' | 'ctaHref'>;

export function HeroCarousel({ slides, footer }: { slides: Slide[]; footer?: ReactNode }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchX = useRef<number | null>(null);
  const count = slides.length;

  const go = useCallback((i: number) => setIndex(((i % count) + count) % count), [count]);

  useEffect(() => {
    if (count < 2 || paused) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = setTimeout(() => go(index + 1), INTERVAL);
    return () => clearTimeout(id);
  }, [index, paused, count, go]);

  if (!count) return null;
  const slide = slides[index];

  return (
    <section
      aria-roledescription="carrossel"
      aria-label="Destaques"
      className="relative isolate -mt-18 flex min-h-[88svh] flex-col justify-end overflow-hidden bg-ink text-white lg:-mt-20 lg:min-h-[92svh]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touchX.current === null) return;
        const delta = e.changedTouches[0].clientX - touchX.current;
        if (Math.abs(delta) > 50) go(index + (delta < 0 ? 1 : -1));
        touchX.current = null;
      }}
    >
      {/* Imagens em crossfade */}
      {slides.map((s, i) => (
        <div
          key={s.id}
          aria-hidden={i !== index}
          className={cn(
            'absolute inset-0 -z-10 transition-opacity duration-1000',
            i === index ? 'opacity-100' : 'opacity-0',
          )}
        >
          <Image
            src={s.imageUrl}
            alt={s.imageAlt}
            fill
            priority={i === 0}
            sizes="100vw"
            quality={75}
            className={cn('object-cover', i === index && 'animate-slow-zoom')}
          />
        </div>
      ))}
      {/* Escurece a base para o texto ficar legível */}
      <div aria-hidden className="absolute inset-0 -z-10 bg-[linear-gradient(to_top,rgba(20,19,17,0.92)_0%,rgba(20,19,17,0.55)_45%,rgba(20,19,17,0.25)_100%)]" />

      <div className="container-site pt-32 pb-10 lg:pb-14">
        <div key={slide.id} className="max-w-3xl" aria-live={paused ? 'polite' : 'off'}>
          <h1 className="animate-hero-in text-display text-white">{slide.title}</h1>
          {slide.subtitle && (
            <p className="mt-5 max-w-xl animate-hero-in text-lg text-white/80 [animation-delay:120ms] sm:text-xl">
              {slide.subtitle}
            </p>
          )}
          <div className="mt-8 flex animate-hero-in flex-wrap gap-3 [animation-delay:220ms]">
            {slide.ctaLabel && slide.ctaHref && (
              <ButtonLink href={slide.ctaHref} size="lg">
                {slide.ctaLabel}
              </ButtonLink>
            )}
            {slide.ctaHref !== '/contato' && (
              <ButtonLink href="/contato" size="lg" variant="outline-light">
                Pedir orçamento
              </ButtonLink>
            )}
          </div>
        </div>

        <div className="mt-12 flex flex-col-reverse gap-6 border-t border-white/15 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="text-sm text-white/75">{footer}</div>

          {count > 1 && (
            <div className="flex items-center gap-4">
              <div className="flex gap-2" role="group" aria-label="Escolher slide">
                {slides.map((s, i) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => go(i)}
                    aria-label={`Slide ${i + 1}: ${s.title}`}
                    aria-current={i === index}
                    className="group grid h-8 place-items-center"
                  >
                    <span
                      className={cn(
                        'block h-0.5 w-8 overflow-hidden bg-white/30 transition-colors group-hover:bg-white/60',
                      )}
                    >
                      {i === index && (
                        <span
                          key={`${index}-${paused}`}
                          className={cn(
                            'block h-full origin-left bg-gold',
                            !paused && 'animate-[progress_7s_linear_both] motion-reduce:animate-none',
                          )}
                        />
                      )}
                    </span>
                  </button>
                ))}
              </div>
              <div className="flex gap-1">
                <button
                  type="button"
                  onClick={() => go(index - 1)}
                  aria-label="Slide anterior"
                  className="grid size-10 place-items-center rounded-full border border-white/25 transition-colors hover:border-white hover:bg-white/10"
                >
                  <ChevronLeft className="size-5" />
                </button>
                <button
                  type="button"
                  onClick={() => go(index + 1)}
                  aria-label="Próximo slide"
                  className="grid size-10 place-items-center rounded-full border border-white/25 transition-colors hover:border-white hover:bg-white/10"
                >
                  <ChevronRight className="size-5" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
