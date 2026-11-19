import { ContactBand } from '@/components/site/contact-band';
import { FeaturedWorks } from '@/components/site/featured-works';
import { HeroCarousel } from '@/components/site/hero-carousel';
import { JsonLd } from '@/components/site/json-ld';
import { OpenStatusBadge } from '@/components/site/open-status';
import { SectionBlock } from '@/components/site/section-block';
import { StoneRack } from '@/components/site/stone-rack';
import { Testimonials } from '@/components/site/testimonials';
import { localBusinessJsonLd } from '@/lib/seo';
import { getHeroSlides, getSections, getTestimonials } from '@/server/services/content';
import { getMaterials } from '@/server/services/materials';
import { getSettings } from '@/server/services/settings';
import { listWorks } from '@/server/services/works';

export default async function HomePage() {
  const [settings, slides, sections, materials, works, testimonials] = await Promise.all([
    getSettings(),
    getHeroSlides(),
    getSections('home'),
    getMaterials(),
    listWorks({ limit: 4 }),
    getTestimonials(),
  ]);

  // Destaques primeiro, depois os demais — até 8 pedras no mostruário.
  const rack = [...materials].sort((a, b) => Number(b.featured) - Number(a.featured)).slice(0, 8);

  return (
    <>
      <JsonLd data={localBusinessJsonLd(settings)} />

      <HeroCarousel
        slides={slides}
        footer={
          <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:gap-6">
            <OpenStatusBadge hours={settings.openingHours} tone="light" />
            {settings.serviceArea && <span>Atendemos {settings.serviceArea}</span>}
          </div>
        }
      />

      {settings.highlights.length > 0 && (
        <section aria-label="Diferenciais" className="border-b border-line">
          <dl className="container-site grid divide-line py-8 sm:grid-cols-3 sm:divide-x">
            {settings.highlights.map((h) => (
              <div key={h.label} className="py-3 sm:px-8 sm:first:pl-0">
                <dt className="sr-only">{h.label}</dt>
                <dd>
                  <span className="block font-serif text-2xl text-ink">{h.value}</span>
                  <span className="text-sm text-stone">{h.label}</span>
                </dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      {sections.map((section) => {
        if (section.anchor === 'materiais') {
          return (
            <SectionBlock key={section.id} section={section} intro>
              <StoneRack items={rack} />
            </SectionBlock>
          );
        }
        if (section.anchor === 'trabalhos') {
          return (
            <SectionBlock key={section.id} section={section} intro>
              <div className="container-site">
                <FeaturedWorks works={works} />
              </div>
            </SectionBlock>
          );
        }
        return <SectionBlock key={section.id} section={section} />;
      })}

      <Testimonials testimonials={testimonials} settings={settings} />
      <ContactBand settings={settings} />
    </>
  );
}
