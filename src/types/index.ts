/**
 * Tipos compartilhados entre servidor e cliente.
 * As respostas da API trafegam em JSON, então datas viram string.
 */
import type * as S from '@/server/db/schema';

export type Serialized<T> = {
  [K in keyof T]: T[K] extends Date ? string : T[K] extends Date | null ? string | null : T[K];
};

export type { OpeningHoursDay, Highlight, ImageFit, SectionLayout, SectionTone } from '@/server/db/schema';

export type SiteSettings = Serialized<S.SiteSettings>;
export type HeroSlide = Serialized<S.HeroSlide>;
export type Section = Serialized<S.Section>;
export type MaterialCategory = Serialized<S.MaterialCategory>;
export type Material = Serialized<S.Material>;
export type WorkCategory = Serialized<S.WorkCategory>;
export type Work = Serialized<S.Work>;
export type Testimonial = Serialized<S.Testimonial>;
export type Lead = Serialized<S.Lead>;
export type LeadStatus = S.LeadStatus;

export type AdminUser = Omit<Serialized<S.AdminUser>, 'passwordHash'>;

export type CategoryRef = { id: number; slug: string; name: string };

export type MaterialWithCategory = Material & { category: CategoryRef };

export type MaterialCategoryWithMaterials = MaterialCategory & { materials: Material[] };

export type WorkWithRelations = Work & {
  category: CategoryRef | null;
  material: { slug: string; name: string; categorySlug: string } | null;
};

export type DashboardStats = {
  leads: { total: number; novos: number; emAtendimento: number };
  works: { total: number; published: number };
  materials: number;
  heroSlides: number;
  recentLeads: Lead[];
};

export type SessionUser = { userId: number; name: string; email: string };
