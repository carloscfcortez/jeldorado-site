import Image from 'next/image';
import Link from 'next/link';
import type { Material } from '@/types';

type RackItem = Pick<Material, 'id' | 'slug' | 'name' | 'imageUrl'> & {
  category: { slug: string; name: string };
};

/**
 * Mostruário: as pedras lado a lado, de ponta a ponta, como chapas no cavalete.
 * Rolagem horizontal com snap em qualquer tamanho de tela.
 */
export function StoneRack({ items }: { items: RackItem[] }) {
  if (!items.length) return null;
  return (
    <div className="relative mt-14">
      <ul
        className="scrollbar-none flex snap-x snap-mandatory gap-[3px] overflow-x-auto overscroll-x-contain px-[var(--rack-inset)] [--rack-inset:max(1.25rem,calc((100vw-76rem)/2+2rem))] [scroll-padding-inline:var(--rack-inset)] max-sm:[--rack-inset:1.25rem]"
        aria-label="Mostruário de pedras"
      >
        {items.map((item) => (
          <li key={item.id} className="w-[72vw] max-w-[22rem] shrink-0 snap-start sm:w-[19rem] lg:w-[21rem]">
            <Link
              href={`/materiais/${item.category.slug}#${item.slug}`}
              className="group relative block aspect-[3/4.4] overflow-hidden bg-carrara"
            >
              {item.imageUrl && (
                <Image
                  src={item.imageUrl}
                  alt={`${item.category.name.replace(/s$/, '')} ${item.name}`}
                  fill
                  sizes="(min-width: 1024px) 21rem, (min-width: 640px) 19rem, 72vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                />
              )}
              <div className="absolute inset-x-0 bottom-0 bg-[linear-gradient(to_top,rgba(20,19,17,0.82),transparent)] px-5 pt-16 pb-5 text-white">
                <p className="text-sm text-white/75">{item.category.name}</p>
                <p className="font-serif text-2xl italic">{item.name}</p>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
