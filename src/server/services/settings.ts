import 'server-only';
import { eq } from 'drizzle-orm';
import { cache } from 'react';
import { db } from '@/server/db';
import { siteSettings, type SiteSettings } from '@/server/db/schema';
import type { SettingsInput } from '@/lib/validations';

const emptyDay = (day: number) => ({
  day,
  closed: true,
  open1: '',
  close1: '',
  open2: '',
  close2: '',
});

/** Usado quando o banco ainda não foi populado. */
export const DEFAULT_SETTINGS: SiteSettings = {
  id: 1,
  companyName: 'J. Eldorado Marmoraria e Granitos',
  tagline: 'Acabamento que faz diferença',
  seoDescription: 'Mármores, granitos e quartzos sob medida.',
  phone: '',
  whatsapp: '',
  whatsappMessage: '',
  email: '',
  addressStreet: '',
  addressDistrict: '',
  addressCity: '',
  addressState: '',
  addressZip: '',
  serviceArea: '',
  mapsUrl: '',
  mapsEmbedUrl: '',
  instagramUrl: '',
  facebookUrl: '',
  googleRating: null,
  googleReviewsCount: null,
  googleReviewsUrl: '',
  openingHours: [0, 1, 2, 3, 4, 5, 6].map(emptyDay),
  highlights: [],
  createdAt: new Date(0),
  updatedAt: new Date(0),
};

/** Deduplicado por requisição (layout, página e metadata usam o mesmo resultado). */
export const getSettings = cache(async (): Promise<SiteSettings> => {
  const [row] = await db.select().from(siteSettings).where(eq(siteSettings.id, 1));
  return row ?? DEFAULT_SETTINGS;
});

export async function saveSettings(input: SettingsInput) {
  const [row] = await db
    .insert(siteSettings)
    .values({ id: 1, ...input })
    .onConflictDoUpdate({ target: siteSettings.id, set: { ...input, updatedAt: new Date() } })
    .returning();
  return row;
}
