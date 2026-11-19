import { sql } from 'drizzle-orm';
import {
  boolean,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  real,
  serial,
  text,
  timestamp,
} from 'drizzle-orm/pg-core';

/* ────────────────────────────────────────────────────────────────────────── */
/* Tipos auxiliares para colunas JSON                                         */
/* ────────────────────────────────────────────────────────────────────────── */

/** Um dia da semana. `day`: 0 = domingo … 6 = sábado. Horários no formato HH:MM. */
export type OpeningHoursDay = {
  day: number;
  closed: boolean;
  open1: string;
  close1: string;
  open2: string;
  close2: string;
};

export type Highlight = { value: string; label: string };

export type ImageFit = 'cover' | 'contain';
export type SectionLayout = 'image-right' | 'image-left' | 'centered';
export type SectionTone = 'default' | 'muted';

const timestamps = {
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
};

/* ────────────────────────────────────────────────────────────────────────── */
/* Enums                                                                      */
/* ────────────────────────────────────────────────────────────────────────── */

export const sectionPageEnum = pgEnum('section_page', ['home', 'sobre']);
export const leadStatusEnum = pgEnum('lead_status', [
  'novo',
  'em_atendimento',
  'concluido',
  'arquivado',
]);

/* ────────────────────────────────────────────────────────────────────────── */
/* Configurações gerais (linha única, id = 1)                                 */
/* ────────────────────────────────────────────────────────────────────────── */

export const siteSettings = pgTable('site_settings', {
  id: integer('id').primaryKey().default(1),
  companyName: text('company_name').notNull(),
  tagline: text('tagline').notNull().default(''),
  seoDescription: text('seo_description').notNull().default(''),
  phone: text('phone').notNull().default(''),
  whatsapp: text('whatsapp').notNull().default(''),
  whatsappMessage: text('whatsapp_message').notNull().default(''),
  email: text('email').notNull().default(''),
  addressStreet: text('address_street').notNull().default(''),
  addressDistrict: text('address_district').notNull().default(''),
  addressCity: text('address_city').notNull().default(''),
  addressState: text('address_state').notNull().default(''),
  addressZip: text('address_zip').notNull().default(''),
  serviceArea: text('service_area').notNull().default(''),
  mapsUrl: text('maps_url').notNull().default(''),
  mapsEmbedUrl: text('maps_embed_url').notNull().default(''),
  instagramUrl: text('instagram_url').notNull().default(''),
  facebookUrl: text('facebook_url').notNull().default(''),
  googleRating: real('google_rating'),
  googleReviewsCount: integer('google_reviews_count'),
  googleReviewsUrl: text('google_reviews_url').notNull().default(''),
  openingHours: jsonb('opening_hours').$type<OpeningHoursDay[]>().notNull().default([]),
  highlights: jsonb('highlights').$type<Highlight[]>().notNull().default([]),
  ...timestamps,
});

/* ────────────────────────────────────────────────────────────────────────── */
/* Conteúdo                                                                   */
/* ────────────────────────────────────────────────────────────────────────── */

export const heroSlides = pgTable('hero_slides', {
  id: serial('id').primaryKey(),
  title: text('title').notNull(),
  subtitle: text('subtitle').notNull().default(''),
  imageUrl: text('image_url').notNull(),
  imageAlt: text('image_alt').notNull().default(''),
  ctaLabel: text('cta_label').notNull().default(''),
  ctaHref: text('cta_href').notNull().default(''),
  position: integer('position').notNull().default(0),
  active: boolean('active').notNull().default(true),
  ...timestamps,
});

/** Blocos de texto + imagem usados na home e na página "Sobre". */
export const sections = pgTable(
  'sections',
  {
    id: serial('id').primaryKey(),
    page: sectionPageEnum('page').notNull(),
    anchor: text('anchor').notNull().default(''),
    eyebrow: text('eyebrow').notNull().default(''),
    title: text('title').notNull(),
    body: text('body').notNull().default(''),
    imageUrl: text('image_url').notNull().default(''),
    imageAlt: text('image_alt').notNull().default(''),
    imageFit: text('image_fit').$type<ImageFit>().notNull().default('cover'),
    layout: text('layout').$type<SectionLayout>().notNull().default('image-right'),
    tone: text('tone').$type<SectionTone>().notNull().default('default'),
    ctaLabel: text('cta_label').notNull().default(''),
    ctaHref: text('cta_href').notNull().default(''),
    position: integer('position').notNull().default(0),
    active: boolean('active').notNull().default(true),
    ...timestamps,
  },
  (t) => [index('sections_page_idx').on(t.page, t.position)],
);

/* ────────────────────────────────────────────────────────────────────────── */
/* Materiais                                                                  */
/* ────────────────────────────────────────────────────────────────────────── */

export const materialCategories = pgTable('material_categories', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  name: text('name').notNull(),
  summary: text('summary').notNull().default(''),
  description: text('description').notNull().default(''),
  imageUrl: text('image_url').notNull().default(''),
  position: integer('position').notNull().default(0),
  active: boolean('active').notNull().default(true),
  ...timestamps,
});

export const materials = pgTable(
  'materials',
  {
    id: serial('id').primaryKey(),
    categoryId: integer('category_id')
      .notNull()
      .references(() => materialCategories.id, { onDelete: 'restrict' }),
    slug: text('slug').notNull().unique(),
    name: text('name').notNull(),
    description: text('description').notNull().default(''),
    imageUrl: text('image_url').notNull().default(''),
    applications: text('applications')
      .array()
      .notNull()
      .default(sql`'{}'::text[]`),
    featured: boolean('featured').notNull().default(false),
    position: integer('position').notNull().default(0),
    active: boolean('active').notNull().default(true),
    ...timestamps,
  },
  (t) => [index('materials_category_idx').on(t.categoryId, t.position)],
);

/* ────────────────────────────────────────────────────────────────────────── */
/* Trabalhos (portfólio)                                                      */
/* ────────────────────────────────────────────────────────────────────────── */

export const workCategories = pgTable('work_categories', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  name: text('name').notNull(),
  position: integer('position').notNull().default(0),
  ...timestamps,
});

export const works = pgTable(
  'works',
  {
    id: serial('id').primaryKey(),
    slug: text('slug').notNull().unique(),
    title: text('title').notNull(),
    summary: text('summary').notNull().default(''),
    description: text('description').notNull().default(''),
    categoryId: integer('category_id').references(() => workCategories.id, {
      onDelete: 'set null',
    }),
    materialId: integer('material_id').references(() => materials.id, { onDelete: 'set null' }),
    location: text('location').notNull().default(''),
    coverImageUrl: text('cover_image_url').notNull().default(''),
    gallery: jsonb('gallery').$type<string[]>().notNull().default([]),
    featured: boolean('featured').notNull().default(false),
    published: boolean('published').notNull().default(true),
    position: integer('position').notNull().default(0),
    ...timestamps,
  },
  (t) => [
    index('works_published_idx').on(t.published, t.position),
    index('works_category_idx').on(t.categoryId),
  ],
);

/* ────────────────────────────────────────────────────────────────────────── */
/* Depoimentos                                                                */
/* ────────────────────────────────────────────────────────────────────────── */

export const testimonials = pgTable('testimonials', {
  id: serial('id').primaryKey(),
  author: text('author').notNull(),
  content: text('content').notNull(),
  /** 1–5 estrelas; nulo quando a nota individual não é conhecida. */
  rating: integer('rating'),
  source: text('source').notNull().default(''),
  position: integer('position').notNull().default(0),
  active: boolean('active').notNull().default(true),
  ...timestamps,
});

/* ────────────────────────────────────────────────────────────────────────── */
/* Pedidos de orçamento (formulário do site)                                  */
/* ────────────────────────────────────────────────────────────────────────── */

export const leads = pgTable(
  'leads',
  {
    id: serial('id').primaryKey(),
    name: text('name').notNull(),
    phone: text('phone').notNull(),
    email: text('email').notNull().default(''),
    message: text('message').notNull().default(''),
    materialInterest: text('material_interest').notNull().default(''),
    projectType: text('project_type').notNull().default(''),
    status: leadStatusEnum('status').notNull().default('novo'),
    notes: text('notes').notNull().default(''),
    ...timestamps,
  },
  (t) => [index('leads_status_idx').on(t.status, t.createdAt)],
);

/* ────────────────────────────────────────────────────────────────────────── */
/* Usuários do painel                                                         */
/* ────────────────────────────────────────────────────────────────────────── */

export const adminUsers = pgTable('admin_users', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  lastLoginAt: timestamp('last_login_at', { withTimezone: true }),
  ...timestamps,
});

/* ────────────────────────────────────────────────────────────────────────── */
/* Tipos inferidos                                                            */
/* ────────────────────────────────────────────────────────────────────────── */

export type SiteSettings = typeof siteSettings.$inferSelect;
export type HeroSlide = typeof heroSlides.$inferSelect;
export type Section = typeof sections.$inferSelect;
export type MaterialCategory = typeof materialCategories.$inferSelect;
export type Material = typeof materials.$inferSelect;
export type WorkCategory = typeof workCategories.$inferSelect;
export type Work = typeof works.$inferSelect;
export type Testimonial = typeof testimonials.$inferSelect;
export type Lead = typeof leads.$inferSelect;
export type LeadStatus = Lead['status'];
export type AdminUser = typeof adminUsers.$inferSelect;
