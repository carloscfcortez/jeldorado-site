import { MapPin } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ContactBand } from '@/components/site/contact-band';
import { PageHeader } from '@/components/site/page-header';
import { Paragraphs } from '@/components/site/section-block';
import { WorkCard } from '@/components/site/work-card';
import { WorkGallery } from '@/components/site/work-gallery';
import { ButtonAnchor, ButtonLink } from '@/components/ui/button';
import { WhatsAppIcon } from '@/components/ui/icons';
import { whatsappUrl } from '@/lib/utils';
import { getSettings } from '@/server/services/settings';
import { getPublishedWorkSlugs, getRelatedWorks, getWorkBySlug } from '@/server/services/works';

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  const works = await getPublishedWorkSlugs();
  return works.map((w) => ({ slug: w.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const work = await getWorkBySlug((await params).slug);
  if (!work) return {};
  return {
    title: work.title,
    description: work.summary || work.description.slice(0, 160),
    alternates: { canonical: `/trabalhos/${work.slug}` },
    openGraph: work.coverImageUrl ? { images: [{ url: work.coverImageUrl }] } : undefined,
  };
}

export default async function WorkPage({ params }: Props) {
  const { slug } = await params;
  const [settings, work] = await Promise.all([getSettings(), getWorkBySlug(slug)]);
  if (!work) notFound();

  const related = await getRelatedWorks(work);
  const images = [work.coverImageUrl, ...work.gallery].filter(
    (src, i, all) => src && all.indexOf(src) === i,
  );
  const whatsapp = whatsappUrl(
    settings.whatsapp,
    `Olá! Vi o trabalho "${work.title}" no site e gostaria de um orçamento parecido.`,
  );

  return (
    <>
      <PageHeader
        title={work.title}
        crumbs={[{ href: '/trabalhos', label: 'Trabalhos' }, { label: work.title }]}
        className="border-b-0 pb-8 lg:pb-10"
      />

      <div className="container-site grid gap-10 pb-20 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-7">
          <WorkGallery images={images} title={work.title} />
        </div>

        <aside className="lg:col-span-5">
          <dl className="grid grid-cols-2 gap-x-6 gap-y-5 border-y border-line py-6 text-sm">
            {work.category && (
              <div>
                <dt className="text-stone">Tipo</dt>
                <dd className="mt-1 font-medium">
                  <Link href={`/trabalhos?categoria=${work.category.slug}`} className="hover:underline">
                    {work.category.name}
                  </Link>
                </dd>
              </div>
            )}
            {work.material && (
              <div>
                <dt className="text-stone">Material</dt>
                <dd className="mt-1 font-medium">
                  <Link
                    href={`/materiais/${work.material.categorySlug}#${work.material.slug}`}
                    className="link"
                  >
                    {work.material.name}
                  </Link>
                </dd>
              </div>
            )}
            {work.location && (
              <div className="col-span-2">
                <dt className="text-stone">Local</dt>
                <dd className="mt-1 flex items-center gap-1.5 font-medium">
                  <MapPin className="size-4" /> {work.location}
                </dd>
              </div>
            )}
          </dl>

          {(work.description || work.summary) && (
            <Paragraphs text={work.description || work.summary} className="mt-6 text-[1.0625rem] text-stone" />
          )}

          <div className="mt-8 flex flex-wrap gap-3">
            {whatsapp && (
              <ButtonAnchor href={whatsapp} target="_blank" rel="noopener">
                <WhatsAppIcon />
                Quero um projeto assim
              </ButtonAnchor>
            )}
            <ButtonLink
              href={`/contato?projeto=${encodeURIComponent(work.category?.name ?? work.title)}${
                work.material ? `&material=${encodeURIComponent(work.material.name)}` : ''
              }`}
              variant="outline"
            >
              Pedir orçamento
            </ButtonLink>
          </div>
        </aside>
      </div>

      {related.length > 0 && (
        <section className="border-t border-line py-16 lg:py-20" aria-labelledby="relacionados">
          <div className="container-site">
            <h2 id="relacionados" className="text-3xl">
              Outros trabalhos
            </h2>
            <ul className="mt-10 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((w) => (
                <li key={w.id}>
                  <WorkCard work={w} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <ContactBand settings={settings} />
    </>
  );
}
