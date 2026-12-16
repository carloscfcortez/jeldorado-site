import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { GoogleTagManager } from '@/components/analytics/google-tag-manager';
import { WhatsAppClickTracker } from '@/components/analytics/whatsapp-click-tracker';
import { SiteFooter } from '@/components/site/footer';
import { SiteHeader } from '@/components/site/header';
import { WhatsAppButton } from '@/components/site/whatsapp-button';
import { telHref, whatsappUrl } from '@/lib/utils';
import { getSettings } from '@/server/services/settings';

/** Páginas públicas são estáticas; o admin invalida o cache a cada alteração. */
export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings();
  return {
    description: s.seoDescription,
    openGraph: {
      type: 'website',
      locale: 'pt_BR',
      siteName: s.companyName,
      description: s.seoDescription,
      images: [{ url: '/images/hero/hero-01.png', width: 1920, height: 640 }],
    },
  };
}

export default async function SiteLayout({ children }: { children: ReactNode }) {
  const settings = await getSettings();
  const whatsapp = whatsappUrl(settings.whatsapp, settings.whatsappMessage);

  return (
    <>
      <GoogleTagManager gtmId={process.env.NEXT_PUBLIC_GTM_ID} />
      <WhatsAppClickTracker />
      <SiteHeader
        companyName={settings.companyName}
        phone={settings.phone}
        phoneHref={telHref(settings.phone)}
        whatsappHref={whatsapp}
        openingHours={settings.openingHours}
      />
      <main id="conteudo" className="pt-18 lg:pt-20">
        {children}
      </main>
      <SiteFooter settings={settings} />
      <WhatsAppButton href={whatsapp} />
    </>
  );
}
