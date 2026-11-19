import { Mail, MapPin, Phone } from 'lucide-react';
import type { Metadata } from 'next';
import { ContactForm } from '@/components/site/contact-form';
import { OpeningHoursTable } from '@/components/site/opening-hours';
import { OpenStatusBadge } from '@/components/site/open-status';
import { PageHeader } from '@/components/site/page-header';
import { ButtonAnchor } from '@/components/ui/button';
import { InstagramIcon, WhatsAppIcon } from '@/components/ui/icons';
import { formatAddress, telHref, whatsappUrl } from '@/lib/utils';
import { getMaterials } from '@/server/services/materials';
import { getSettings } from '@/server/services/settings';
import { getWorkCategories } from '@/server/services/works';

export const metadata: Metadata = {
  title: 'Contato e orçamento',
  description:
    'Peça seu orçamento de mármore, granito ou quartzo. Atendimento pelo WhatsApp, telefone ou no nosso endereço em Várzea Grande (MT).',
  alternates: { canonical: '/contato' },
};

export default async function ContactPage() {
  const [settings, materials, workCategories] = await Promise.all([
    getSettings(),
    getMaterials(),
    getWorkCategories(),
  ]);
  const address = formatAddress(settings);
  const whatsapp = whatsappUrl(settings.whatsapp, settings.whatsappMessage);
  const directions = settings.mapsUrl || `https://maps.google.com/?q=${encodeURIComponent(address.full)}`;

  return (
    <>
      <PageHeader
        title="Peça seu orçamento"
        crumbs={[{ label: 'Contato' }]}
        intro="Preencha o formulário ou fale direto com a gente pelo WhatsApp. Quanto mais detalhes, mais rápido conseguimos responder com valores."
      />

      <div className="container-site grid gap-14 py-14 lg:grid-cols-12 lg:gap-12 lg:py-20">
        <section className="lg:col-span-7" aria-label="Formulário de orçamento">
          <ContactForm
            whatsapp={settings.whatsapp}
            initialMaterials={JSON.parse(JSON.stringify(materials))}
            projectTypes={workCategories.map(({ id, name }) => ({ id, name }))}
          />
        </section>

        <aside className="space-y-10 lg:col-span-4 lg:col-start-9">
          <div>
            <h2 className="text-2xl">Atendimento</h2>
            <OpenStatusBadge hours={settings.openingHours} className="mt-3 text-stone" />
            <div className="mt-5 space-y-3">
              {whatsapp && (
                <ButtonAnchor href={whatsapp} target="_blank" rel="noopener" className="w-full">
                  <WhatsAppIcon /> Conversar no WhatsApp
                </ButtonAnchor>
              )}
              {settings.phone && (
                <ButtonAnchor href={telHref(settings.phone)} variant="outline" className="w-full">
                  <Phone /> Ligar para {settings.phone}
                </ButtonAnchor>
              )}
            </div>
            <ul className="mt-5 space-y-2 text-[0.9375rem]">
              {settings.email && (
                <li>
                  <a href={`mailto:${settings.email}`} className="inline-flex items-center gap-2 hover:underline">
                    <Mail className="size-4" /> {settings.email}
                  </a>
                </li>
              )}
              {settings.instagramUrl && (
                <li>
                  <a href={settings.instagramUrl} target="_blank" rel="noopener" className="inline-flex items-center gap-2 hover:underline">
                    <InstagramIcon className="size-4" /> Instagram
                  </a>
                </li>
              )}
            </ul>
          </div>

          {address.full && (
            <div>
              <h2 className="text-2xl">Endereço</h2>
              <address className="mt-3 flex gap-2 not-italic text-stone">
                <MapPin className="mt-1 size-4 shrink-0" />
                <span>
                  {address.line1}
                  <br />
                  {address.line2}
                </span>
              </address>
              <a href={directions} target="_blank" rel="noopener" className="link mt-3 inline-block text-[0.9375rem]">
                Como chegar
              </a>
            </div>
          )}

          <div>
            <h2 className="text-2xl">Horário</h2>
            <div className="mt-3">
              <OpeningHoursTable hours={settings.openingHours} />
            </div>
          </div>
        </aside>
      </div>

      {settings.mapsEmbedUrl && (
        <div className="h-[22rem] border-t border-line bg-carrara lg:h-[28rem]">
          <iframe
            src={settings.mapsEmbedUrl}
            title={`Mapa: ${settings.companyName}`}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="h-full w-full border-0 grayscale-[0.4]"
            allowFullScreen
          />
        </div>
      )}
    </>
  );
}
