import 'server-only';
import { and, asc, eq } from 'drizzle-orm';
import { cache } from 'react';
import { db } from '@/server/db';
import { heroSlides, sections, testimonials } from '@/server/db/schema';

export const getHeroSlides = cache(async () =>
  db
    .select()
    .from(heroSlides)
    .where(eq(heroSlides.active, true))
    .orderBy(asc(heroSlides.position), asc(heroSlides.id)),
);

export const getSections = cache(async (page: 'home' | 'sobre') =>
  db
    .select()
    .from(sections)
    .where(and(eq(sections.page, page), eq(sections.active, true)))
    .orderBy(asc(sections.position), asc(sections.id)),
);

export const getTestimonials = cache(async () =>
  db
    .select()
    .from(testimonials)
    .where(eq(testimonials.active, true))
    .orderBy(asc(testimonials.position), asc(testimonials.id)),
);
