'use client';

import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import Image from 'next/image';
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { cn } from '@/lib/utils';

export type LightboxImage = { src: string; alt: string };

/** Visualização em tela cheia (dialog nativo: foco preso, Esc fecha). Setas navegam. */
export function useLightbox(images: LightboxImage[]) {
  const ref = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState(0);
  const count = images.length;

  const open = useCallback((i: number) => {
    setIndex(i);
    ref.current?.showModal();
  }, []);
  const close = useCallback(() => ref.current?.close(), []);
  const go = useCallback((delta: number) => setIndex((i) => (i + delta + count) % count), [count]);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    const onKey = (e: KeyboardEvent) => {
      if (!dialog.open || count < 2) return;
      if (e.key === 'ArrowRight') go(1);
      if (e.key === 'ArrowLeft') go(-1);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [go, count]);

  const current = images[index];

  const dialog: ReactNode = (
    <dialog
      ref={ref}
      aria-label="Visualizar imagem"
      onClick={(e) => e.target === e.currentTarget && close()}
      className="m-0 h-dvh max-h-none w-screen max-w-none bg-transparent p-0 backdrop:bg-ink/95"
    >
      {current && (
        <div className="relative flex h-full w-full items-center justify-center p-4 sm:p-12" onClick={(e) => e.target === e.currentTarget && close()}>
          <div className="relative h-full w-full">
            <Image src={current.src} alt={current.alt} fill sizes="100vw" quality={85} className="object-contain" />
          </div>
          <p className="absolute inset-x-0 bottom-4 text-center text-sm text-white/80">
            {current.alt}
            {count > 1 && <span className="ml-2 text-white/50">{index + 1} de {count}</span>}
          </p>
          <button
            type="button"
            onClick={close}
            aria-label="Fechar"
            className="absolute top-4 right-4 grid size-11 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20"
          >
            <X className="size-6" />
          </button>
          {count > 1 && (
            <>
              <button type="button" onClick={() => go(-1)} aria-label="Imagem anterior" className={navBtn('left-3 sm:left-6')}>
                <ChevronLeft className="size-6" />
              </button>
              <button type="button" onClick={() => go(1)} aria-label="Próxima imagem" className={navBtn('right-3 sm:right-6')}>
                <ChevronRight className="size-6" />
              </button>
            </>
          )}
        </div>
      )}
    </dialog>
  );

  return { open, dialog };
}

const navBtn = (pos: string) =>
  cn('absolute top-1/2 grid size-12 -translate-y-1/2 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20', pos);

/** Imagem clicável que abre em tela cheia (usada nos materiais). */
export function ZoomableImage({
  src,
  alt,
  sizes,
  className,
  priority,
}: {
  src: string;
  alt: string;
  sizes: string;
  className?: string;
  priority?: boolean;
}) {
  const { open, dialog } = useLightbox([{ src, alt }]);
  return (
    <>
      <button
        type="button"
        onClick={() => open(0)}
        className={cn('group relative block w-full cursor-zoom-in overflow-hidden bg-carrara', className)}
        aria-label={`Ampliar imagem: ${alt}`}
      >
        <Image src={src} alt={alt} fill sizes={sizes} priority={priority} className="object-cover transition-transform duration-700 group-hover:scale-[1.03]" />
        <span className="absolute right-3 bottom-3 rounded-[3px] bg-ink/70 px-2.5 py-1 text-xs text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
          Ver textura ampliada
        </span>
      </button>
      {dialog}
    </>
  );
}
