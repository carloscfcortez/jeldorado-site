import { ImageOff } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import type { Work } from '@/types';

export type WorkCardData = Pick<Work, 'id' | 'slug' | 'title' | 'summary' | 'coverImageUrl'> & {
  category: { name: string } | null;
  material: { name: string } | null;
};

export function WorkCard({
  work,
  large = false,
  sizes = '(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw',
  className,
}: {
  work: WorkCardData;
  large?: boolean;
  sizes?: string;
  className?: string;
}) {
  const meta = [work.category?.name, work.material?.name].filter(Boolean).join(', ');
  return (
    <article className={cn('group relative flex flex-col', className)}>
      <div className={cn('relative overflow-hidden bg-carrara', large ? 'aspect-[4/3] lg:aspect-auto lg:flex-1' : 'aspect-[4/3]')}>
        {work.coverImageUrl ? (
          <Image
            src={work.coverImageUrl}
            alt={work.title}
            fill
            sizes={sizes}
            className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="grid h-full place-items-center text-stone-light">
            <ImageOff className="size-8" aria-hidden />
          </div>
        )}
      </div>
      <div className="pt-4">
        {meta && <p className="text-sm text-stone">{meta}</p>}
        <h3 className={cn('mt-1', large ? 'text-2xl lg:text-3xl' : 'text-xl')}>
          <Link href={`/trabalhos/${work.slug}`} className="after:absolute after:inset-0 group-hover:underline group-hover:decoration-gold group-hover:underline-offset-4">
            {work.title}
          </Link>
        </h3>
        {large && work.summary && <p className="mt-2 max-w-prose text-stone">{work.summary}</p>}
      </div>
    </article>
  );
}
