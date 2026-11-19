import type { SiteSettings } from '@/server/db/schema';
import { formatAddress, periodsOf, SITE_URL } from './utils';

const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

/** schema.org/HomeAndConstructionBusiness — aparece no Google com endereço e horário. */
export function localBusinessJsonLd(s: SiteSettings) {
  const address = formatAddress(s);
  const openingHoursSpecification = s.openingHours.flatMap((day) =>
    periodsOf(day).map(([opens, closes]) => ({
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: `https://schema.org/${DAY_NAMES[day.day]}`,
      opens,
      closes,
    })),
  );

  return {
    '@context': 'https://schema.org',
    '@type': 'HomeAndConstructionBusiness',
    '@id': `${SITE_URL}/#empresa`,
    name: s.companyName,
    description: s.seoDescription,
    url: SITE_URL,
    logo: `${SITE_URL}/images/logo.png`,
    image: `${SITE_URL}/images/hero/hero-01.png`,
    telephone: s.phone || undefined,
    email: s.email || undefined,
    address: address.full
      ? {
          '@type': 'PostalAddress',
          streetAddress: s.addressStreet,
          addressLocality: s.addressCity,
          addressRegion: s.addressState,
          postalCode: s.addressZip,
          addressCountry: 'BR',
        }
      : undefined,
    areaServed: s.serviceArea || undefined,
    openingHoursSpecification,
    sameAs: [s.instagramUrl, s.facebookUrl].filter(Boolean),
    aggregateRating:
      s.googleRating != null && s.googleReviewsCount
        ? {
            '@type': 'AggregateRating',
            ratingValue: s.googleRating,
            reviewCount: s.googleReviewsCount,
          }
        : undefined,
  };
}
