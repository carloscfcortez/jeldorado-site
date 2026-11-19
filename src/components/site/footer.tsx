import { MapPin, Phone, Mail } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { FacebookIcon, InstagramIcon, WhatsAppIcon } from '@/components/ui/icons';
import { formatAddress, formatDayHours, telHref, WEEKDAYS, whatsappUrl } from '@/lib/utils';
import type { SiteSettings } from '@/server/db/schema';
import { NAV_ITEMS } from './nav';

export function SiteFooter({ settings }: { settings: SiteSettings }) {
  const address = formatAddress(settings);
  const whatsapp = whatsappUrl(settings.whatsapp, settings.whatsappMessage);
  // Segunda → domingo
  const week = [1, 2, 3, 4, 5, 6, 0].map((d) => settings.openingHours.find((h) => h.day === d));

  return (
    <footer className="bg-ink text-white/75">
      <div className="container-site grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-[1.2fr_0.7fr_1fr_1.1fr] lg:gap-10">
        <div className="max-w-xs">
          <Image src="/images/logo.png" alt={settings.companyName} width={56} height={56} className="size-14" />
          <p className="mt-5 font-serif text-xl text-white">{settings.tagline}</p>
          {settings.serviceArea && <p className="mt-2 text-sm">Atendemos {settings.serviceArea}.</p>}
          <div className="mt-6 flex gap-2">
            {settings.instagramUrl && (
              <a href={settings.instagramUrl} target="_blank" rel="noopener" aria-label="Instagram" className="grid size-10 place-items-center rounded-full border border-white/20 transition-colors hover:border-gold hover:text-gold">
                <InstagramIcon className="size-5" />
              </a>
            )}
            {settings.facebookUrl && (
              <a href={settings.facebookUrl} target="_blank" rel="noopener" aria-label="Facebook" className="grid size-10 place-items-center rounded-full border border-white/20 transition-colors hover:border-gold hover:text-gold">
                <FacebookIcon className="size-5" />
              </a>
            )}
            {whatsapp && (
              <a href={whatsapp} target="_blank" rel="noopener" aria-label="WhatsApp" className="grid size-10 place-items-center rounded-full border border-white/20 transition-colors hover:border-gold hover:text-gold">
                <WhatsAppIcon className="size-5" />
              </a>
            )}
          </div>
        </div>

        <nav aria-label="Rodapé">
          <h2 className="font-sans text-sm font-semibold text-white">Navegação</h2>
          <ul className="mt-4 space-y-2.5 text-sm">
            {NAV_ITEMS.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="transition-colors hover:text-gold">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h2 className="font-sans text-sm font-semibold text-white">Contato</h2>
          <ul className="mt-4 space-y-3 text-sm">
            {settings.phone && (
              <li>
                <a href={telHref(settings.phone)} className="flex gap-2.5 transition-colors hover:text-gold">
                  <Phone className="mt-0.5 size-4 shrink-0" /> {settings.phone}
                </a>
              </li>
            )}
            {settings.email && (
              <li>
                <a href={`mailto:${settings.email}`} className="flex gap-2.5 break-all transition-colors hover:text-gold">
                  <Mail className="mt-0.5 size-4 shrink-0" /> {settings.email}
                </a>
              </li>
            )}
            {address.full && (
              <li>
                <a
                  href={settings.mapsUrl || `https://maps.google.com/?q=${encodeURIComponent(address.full)}`}
                  target="_blank"
                  rel="noopener"
                  className="flex gap-2.5 transition-colors hover:text-gold"
                >
                  <MapPin className="mt-0.5 size-4 shrink-0" />
                  <span>
                    {address.line1}
                    <br />
                    {address.line2}
                  </span>
                </a>
              </li>
            )}
          </ul>
        </div>

        <div>
          <h2 className="font-sans text-sm font-semibold text-white">Horário de atendimento</h2>
          <dl className="mt-4 space-y-1.5 text-sm">
            {week.map((day, i) =>
              day ? (
                <div key={day.day} className="flex justify-between gap-4">
                  <dt>{WEEKDAYS[[1, 2, 3, 4, 5, 6, 0][i]]}</dt>
                  <dd className="text-right text-white/90">{formatDayHours(day)}</dd>
                </div>
              ) : null,
            )}
          </dl>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="container-site flex flex-col gap-2 py-6 text-xs text-white/50 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {settings.companyName}. Todos os direitos reservados.
          </p>
          <Link href="/admin" className="transition-colors hover:text-white/80">
            Área administrativa
          </Link>
        </div>
      </div>
    </footer>
  );
}
