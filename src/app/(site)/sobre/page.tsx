import type { Metadata } from 'next';
import { ContactBand } from '@/components/site/contact-band';
import { PageHeader } from '@/components/site/page-header';
import { SectionBlock } from '@/components/site/section-block';
import { getSections } from '@/server/services/content';
import { getSettings } from '@/server/services/settings';

export const metadata: Metadata = {
  title: 'Sobre nós',
  description:
    'Conheça a história, a equipe e o padrão de qualidade da J. Eldorado Marmoraria e Granitos, em Várzea Grande (MT).',
  alternates: { canonical: '/sobre' },
};

export default async function AboutPage() {
  const [settings, sections] = await Promise.all([getSettings(), getSections('sobre')]);

  return (
    <>
      <PageHeader
        title="Sobre nós"
        crumbs={[{ label: 'Sobre nós' }]}
        intro={settings.tagline ? `${settings.tagline}. Mármores, granitos e quartzos trabalhados com cuidado em cada etapa.` : undefined}
      />
      {sections.map((section) => (
        <SectionBlock key={section.id} section={section} />
      ))}
      <ContactBand settings={settings} />
    </>
  );
}
