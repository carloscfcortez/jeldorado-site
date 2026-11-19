'use client';

import { Expand } from 'lucide-react';
import Image from 'next/image';
import { useState } from 'react';
import { cn } from '@/lib/utils';
import { useLightbox } from './lightbox';

export function WorkGallery({ images, title }: { images: string[]; title: string }) {
  const items = images.map((src, i) => ({ src, alt: `${title}, foto ${i + 1}` }));
  const [active, setActive] = useState(0);
  const { open, dialog } = useLightbox(items);

  if (!items.length) return null;
  const current = items[active];

  return (
    <div>
      <button
        type="button"
        onClick={() => open(active)}
        className="group relative block aspect-[4/3] w-full cursor-zoom-in overflow-hidden bg-carrara"
        aria-label="Ampliar foto"
      >
        <Image src={current.src} alt={current.alt} fill priority sizes="(min-width: 1024px) 60vw, 100vw" className="object-cover" />
        <span className="absolute right-3 bottom-3 grid size-10 place-items-center rounded-full bg-ink/70 text-white">
          <Expand className="size-4" />
        </span>
      </button>

      {items.length > 1 && (
        <ul className="mt-3 grid grid-cols-4 gap-3 sm:grid-cols-6">
          {items.map((img, i) => (
            <li key={img.src + i}>
              <button
                type="button"
                onClick={() => setActive(i)}
                aria-label={`Mostrar foto ${i + 1}`}
                aria-current={i === active}
                className={cn(
                  'relative block aspect-square w-full overflow-hidden bg-carrara outline-offset-2',
                  i === active ? 'ring-2 ring-gold' : 'opacity-75 hover:opacity-100',
                )}
              >
                <Image src={img.src} alt="" fill sizes="120px" className="object-cover" />
              </button>
            </li>
          ))}
        </ul>
      )}
      {dialog}
    </div>
  );
}
