import Link from 'next/link';
import { WorkCard, type WorkCardData } from './work-card';

/** Grade assimétrica: o primeiro trabalho em destaque, os demais menores + atalho para o portfólio. */
export function FeaturedWorks({ works }: { works: WorkCardData[] }) {
  if (!works.length) return null;
  const [first, ...rest] = works;
  return (
    <div className="mt-14 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4 lg:grid-rows-[auto_auto]">
      <WorkCard work={first} large sizes="(min-width: 1024px) 50vw, 100vw" className="sm:col-span-2 lg:row-span-2" />
      {rest.slice(0, 3).map((work) => (
        <WorkCard key={work.id} work={work} sizes="(min-width: 1024px) 25vw, 50vw" />
      ))}
      <Link
        href="/trabalhos"
        className="flex min-h-48 flex-col justify-end border border-line p-6 transition-colors hover:border-ink"
      >
        <span className="font-serif text-2xl">Ver todos os trabalhos</span>
        <span className="mt-2 text-sm text-stone">Pias, bancadas, escadas, churrasqueiras e mais</span>
      </Link>
    </div>
  );
}
