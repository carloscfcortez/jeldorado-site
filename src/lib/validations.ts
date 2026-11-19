/**
 * Schemas Zod compartilhados entre formulários (cliente) e API routes (servidor).
 */
import { z } from 'zod';

// Mensagens padrão do Zod em português.
z.config(z.locales.ptBR());

/* ── Primitivos ───────────────────────────────────────────────────────────── */

const text = (max = 255) => z.string().trim().max(max, `Máximo de ${max} caracteres`);

const required = (label: string, max = 255) =>
  z.string().trim().min(1, `${label} é obrigatório`).max(max, `Máximo de ${max} caracteres`);

const position = z.number({ error: 'Informe um número' }).int().min(0).max(9999);

export const slugSchema = z
  .string()
  .trim()
  .min(1, 'Informe o slug')
  .max(120)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Use apenas letras minúsculas, números e hífens');

/** Caminho local (/images/...) ou URL https (Vercel Blob). Vazio permitido. */
export const imageUrlSchema = z
  .string()
  .trim()
  .max(2048)
  .refine((v) => v === '' || v.startsWith('/') || v.startsWith('https://'), 'URL de imagem inválida');

const requiredImage = imageUrlSchema.refine((v) => v !== '', 'Envie uma imagem');

/** Links internos (/contato, #ancora) ou externos (https://, mailto:, tel:). */
const hrefSchema = z
  .string()
  .trim()
  .max(2048)
  .refine(
    (v) => v === '' || /^(\/|#|https?:\/\/|mailto:|tel:)/.test(v),
    'Use um caminho (/pagina) ou URL completa (https://…)',
  );

const emailOptional = z
  .string()
  .trim()
  .max(160)
  .refine((v) => v === '' || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), 'E-mail inválido');

const time = z
  .string()
  .trim()
  .regex(/^$|^([01]\d|2[0-3]):[0-5]\d$/, 'Use o formato HH:MM');

/* ── Configurações ────────────────────────────────────────────────────────── */

export const openingHoursDaySchema = z.object({
  day: z.number().int().min(0).max(6),
  closed: z.boolean(),
  open1: time,
  close1: time,
  open2: time,
  close2: time,
});

export const highlightSchema = z.object({
  value: required('Valor', 30),
  label: required('Descrição', 80),
});

export const settingsSchema = z.object({
  companyName: required('Nome da empresa', 120),
  tagline: text(160),
  seoDescription: text(320),
  phone: text(40),
  whatsapp: z
    .string()
    .trim()
    .regex(/^\d{0,15}$/, 'Apenas números, com DDI e DDD (ex.: 5565999999999)'),
  whatsappMessage: text(300),
  email: emailOptional,
  addressStreet: text(160),
  addressDistrict: text(120),
  addressCity: text(120),
  addressState: text(2),
  addressZip: text(12),
  serviceArea: text(160),
  mapsUrl: hrefSchema,
  mapsEmbedUrl: hrefSchema,
  instagramUrl: hrefSchema,
  facebookUrl: hrefSchema,
  googleRating: z.number().min(0).max(5).nullable(),
  googleReviewsCount: z.number().int().min(0).nullable(),
  googleReviewsUrl: hrefSchema,
  openingHours: z.array(openingHoursDaySchema).length(7),
  highlights: z.array(highlightSchema).max(4, 'No máximo 4 destaques'),
});
export type SettingsInput = z.infer<typeof settingsSchema>;

/* ── Conteúdo ─────────────────────────────────────────────────────────────── */

export const heroSlideSchema = z.object({
  title: required('Título', 120),
  subtitle: text(240),
  imageUrl: requiredImage,
  imageAlt: text(160),
  ctaLabel: text(40),
  ctaHref: hrefSchema,
  position,
  active: z.boolean(),
});
export type HeroSlideInput = z.infer<typeof heroSlideSchema>;

export const sectionSchema = z.object({
  page: z.enum(['home', 'sobre']),
  anchor: z
    .string()
    .trim()
    .max(60)
    .regex(/^$|^[a-z0-9-]+$/, 'Use letras minúsculas, números e hífens'),
  eyebrow: text(80),
  title: required('Título', 160),
  body: text(4000),
  imageUrl: imageUrlSchema,
  imageAlt: text(160),
  imageFit: z.enum(['cover', 'contain']),
  layout: z.enum(['image-right', 'image-left', 'centered']),
  tone: z.enum(['default', 'muted']),
  ctaLabel: text(40),
  ctaHref: hrefSchema,
  position,
  active: z.boolean(),
});
export type SectionInput = z.infer<typeof sectionSchema>;

/* ── Materiais ────────────────────────────────────────────────────────────── */

export const materialCategorySchema = z.object({
  slug: slugSchema,
  name: required('Nome', 80),
  summary: text(400),
  description: text(1000),
  imageUrl: imageUrlSchema,
  position,
  active: z.boolean(),
});
export type MaterialCategoryInput = z.infer<typeof materialCategorySchema>;

export const materialSchema = z.object({
  categoryId: z.number({ error: 'Selecione a categoria' }).int().positive('Selecione a categoria'),
  slug: slugSchema,
  name: required('Nome', 80),
  description: text(4000),
  imageUrl: imageUrlSchema,
  applications: z.array(z.string().trim().min(1).max(40)).max(12, 'No máximo 12 aplicações'),
  featured: z.boolean(),
  position,
  active: z.boolean(),
});
export type MaterialInput = z.infer<typeof materialSchema>;

/* ── Trabalhos ────────────────────────────────────────────────────────────── */

export const workCategorySchema = z.object({
  slug: slugSchema,
  name: required('Nome', 80),
  position,
});
export type WorkCategoryInput = z.infer<typeof workCategorySchema>;

export const workSchema = z.object({
  slug: slugSchema,
  title: required('Título', 120),
  summary: text(400),
  description: text(5000),
  categoryId: z.number().int().positive().nullable(),
  materialId: z.number().int().positive().nullable(),
  location: text(120),
  coverImageUrl: imageUrlSchema,
  gallery: z.array(imageUrlSchema).max(30, 'No máximo 30 fotos'),
  featured: z.boolean(),
  published: z.boolean(),
  position,
});
export type WorkInput = z.infer<typeof workSchema>;

export const workFiltersSchema = z.object({
  search: z.string().trim().max(100).optional(),
  category: z.string().trim().max(120).optional(),
  featured: z.enum(['true', 'false']).optional(),
  limit: z.coerce.number().int().min(1).max(100).optional(),
});
export type WorkFilters = {
  search?: string;
  category?: string;
  featured?: boolean;
  limit?: number;
};

/* ── Depoimentos ──────────────────────────────────────────────────────────── */

export const testimonialSchema = z.object({
  author: required('Autor', 80),
  content: required('Depoimento', 1000),
  rating: z.number().int().min(1).max(5).nullable(),
  source: text(40),
  position,
  active: z.boolean(),
});
export type TestimonialInput = z.infer<typeof testimonialSchema>;

/* ── Orçamentos ───────────────────────────────────────────────────────────── */

export const leadSchema = z.object({
  name: z.string().trim().min(2, 'Informe seu nome').max(120),
  phone: z
    .string()
    .trim()
    .max(30)
    .refine((v) => v.replace(/\D/g, '').length >= 10, 'Informe um telefone com DDD'),
  email: emailOptional,
  projectType: text(60),
  materialInterest: text(120),
  message: text(2000),
  /** Honeypot anti-spam: humanos não veem este campo. */
  website: z.string().max(200).optional(),
});
export type LeadInput = z.infer<typeof leadSchema>;

export const leadStatuses = ['novo', 'em_atendimento', 'concluido', 'arquivado'] as const;

export const leadUpdateSchema = z.object({
  status: z.enum(leadStatuses).optional(),
  notes: text(4000).optional(),
});
export type LeadUpdateInput = z.infer<typeof leadUpdateSchema>;

/* ── Autenticação e usuários ──────────────────────────────────────────────── */

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().min(1, 'Informe o e-mail').max(160),
  password: z.string().min(1, 'Informe a senha').max(200),
});
export type LoginInput = z.infer<typeof loginSchema>;

export const createUserSchema = z.object({
  name: required('Nome', 80),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .max(160)
    .regex(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'E-mail inválido'),
  password: z.string().min(8, 'Mínimo de 8 caracteres').max(200),
});
export type CreateUserInput = z.infer<typeof createUserSchema>;

export const updateUserSchema = z.object({
  name: required('Nome', 80).optional(),
  password: z.string().min(8, 'Mínimo de 8 caracteres').max(200).optional(),
});
export type UpdateUserInput = z.infer<typeof updateUserSchema>;
