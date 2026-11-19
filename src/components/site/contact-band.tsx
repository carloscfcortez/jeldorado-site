import { MapPin, Phone } from 'lucide-react';
import { ButtonAnchor, ButtonLink } from '@/components/ui/button';
import { WhatsAppIcon } from '@/components/ui/icons';
import { formatAddress, telHref, whatsappUrl } from '@/lib/utils';
import type { SiteSettings } from '@/types';
import { OpenStatusBadge } from './open-status';

/** Chamada final para orçamento, presente nas páginas públicas. */
export function ContactBand({
  settings,
  title = 'Vamos orçar o seu projeto?',
  text = 'Conte o que você precisa: medidas, fotos do ambiente ou só a ideia. A gente ajuda a escolher a pedra e envia o orçamento sem compromisso.',
  whatsappMessage,
}: {
  settings: Pick<
    SiteSettings,
    'whatsapp' | 'whatsappMessage' | 'phone' | 'openingHours' | 'addressStreet' | 'addressDistrict' | 'addressCity' | 'addressState' | 'addressZip' | 'mapsUrl'
  >;
  title?: string;
  text?: string;
  whatsappMessage?: string;
}) {
  const whatsapp = whatsappUrl(settings.whatsapp, whatsappMessage ?? settings.whatsappMessage);
  const address = formatAddress(settings);

  return (
    <section className="bg-ink text-white" aria-labelledby="cta-titulo">
      <div className="container-site grid gap-10 py-20 lg:grid-cols-12 lg:py-24">
        <div className="lg:col-span-7">
          <h2 id="cta-titulo" className="text-title text-white">
            {title}
          </h2>
          <p className="mt-5 max-w-xl text-lg text-white/75">{text}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            {whatsapp && (
              <ButtonAnchor href={whatsapp} target="_blank" rel="noopener" size="lg">
                <WhatsAppIcon />
                Chamar no WhatsApp
              </ButtonAnchor>
            )}
            <ButtonLink href="/contato" size="lg" variant="outline-light">
              Preencher formulário
            </ButtonLink>
          </div>
        </div>

        <div className="space-y-4 text-white/75 lg:col-span-4 lg:col-start-9 lg:self-end">
          <OpenStatusBadge hours={settings.openingHours} tone="light" className="text-white/90" />
          {settings.phone && (
            <a href={telHref(settings.phone)} className="flex items-center gap-3 hover:text-gold">
              <Phone className="size-4" /> {settings.phone}
            </a>
          )}
          {address.full && (
            <a
              href={settings.mapsUrl || `https://maps.google.com/?q=${encodeURIComponent(address.full)}`}
              target="_blank"
              rel="noopener"
              className="flex gap-3 hover:text-gold"
            >
              <MapPin className="mt-1 size-4 shrink-0" />
              <span>{address.full}</span>
            </a>
          )}
        </div>
      </div>
    </section>
  );
}
