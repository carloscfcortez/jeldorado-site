import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ContactBand } from '@/components/site/contact-band';
import { ZoomableImage } from '@/components/site/lightbox';
import { PageHeader } from '@/components/site/page-header';
import { ButtonAnchor, ButtonLink } from '@/components/ui/button';
import { WhatsAppIcon } from '@/components/ui/icons';
import { cn, whatsappUrl } from '@/lib/utils';
import { getMaterialCategories, getMaterialCategoryBySlug } from '@/server/services/materials';
import { getSettings } from '@/server/services/settings';

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  const categories = await getMaterialCategories();
  return categories.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const category = await getMaterialCategoryBySlug((await params).slug);
  if (!category) return {};
  return {
    title: category.name,
    description: `${category.summary} Opções: ${category.materials.map((m) => m.name).join(', ')}.`,
    alternates: { canonical: `/materiais/${category.slug}` },
  };
}

/** "Granitos" → "Granito" para compor "Granito Preto São Gabriel". */
const singular = (name: string) => name.replace(/s$/i, '');

export default async function MaterialCategoryPage({ params }: Props) {
  const { slug } = await params;
  const [settings, category, categories] = await Promise.all([
    getSettings(),
    getMaterialCategoryBySlug(slug),
    getMaterialCategories(),
  ]);
  if (!category) notFound();

  return (
    <>
      <PageHeader
        title={category.name}
        italic
        crumbs={[{ href: '/materiais', label: 'Materiais' }, { label: category.name }]}
        intro={category.description || category.summary}
      >
        <nav aria-label="Outras categorias" className="mt-8 flex flex-wrap gap-2">
          {categories.map((c) => (
            <Link
              key={c.id}
              href={`/materiais/${c.slug}`}
              aria-current={c.slug === slug ? 'page' : undefined}
              className="h-10 rounded-full border border-line px-4 leading-10 text-sm transition-colors hover:border-ink aria-[current=page]:border-ink aria-[current=page]:bg-ink aria-[current=page]:text-white"
            >
              {c.name}
            </Link>
          ))}
        </nav>
      </PageHeader>

      <div className="container-site divide-y divide-line">
        {category.materials.length === 0 && (
          <p className="py-16 text-stone">Em breve novas opções nesta categoria.</p>
        )}
        {category.materials.map((material, i) => {
          const fullName = `${singular(category.name)} ${material.name}`;
          const whatsapp = whatsappUrl(
            settings.whatsapp,
            `Olá! Gostaria de um orçamento com ${fullName}.`,
          );
          return (
            <article
              key={material.id}
              id={material.slug}
              className="grid gap-8 py-14 md:grid-cols-12 md:gap-10 lg:py-20"
            >
              <div className={cn('md:col-span-6', i % 2 === 1 && 'md:order-2 md:col-start-7')}>
                {material.imageUrl && (
                  <ZoomableImage
                    src={material.imageUrl}
                    alt={fullName}
                    priority={i === 0}
                    sizes="(min-width: 768px) 50vw, 100vw"
                    className="aspect-[4/3]"
                  />
                )}
              </div>
              <div className={cn('md:col-span-5 md:self-center', i % 2 === 1 ? 'md:order-1' : 'md:col-start-8')}>
                <h2 className="text-4xl italic">{material.name}</h2>
                <p className="mt-5 text-[1.0625rem] text-stone">{material.description}</p>
                {material.applications.length > 0 && (
                  <div className="mt-6">
                    <h3 className="font-sans text-sm font-semibold">Indicado para</h3>
                    <ul className="mt-3 flex flex-wrap gap-2">
                      {material.applications.map((a) => (
                        <li key={a} className="rounded-full bg-carrara px-3 py-1 text-sm">
                          {a}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                <div className="mt-8 flex flex-wrap gap-3">
                  <ButtonLink href={`/contato?material=${encodeURIComponent(fullName)}`}>
                    Pedir orçamento com esta pedra
                  </ButtonLink>
                  {whatsapp && (
                    <ButtonAnchor href={whatsapp} target="_blank" rel="noopener" variant="outline">
                      <WhatsAppIcon />
                      Perguntar no WhatsApp
                    </ButtonAnchor>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>

      <ContactBand settings={settings} />
    </>
  );
}
