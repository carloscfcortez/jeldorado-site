import { queryOptions } from '@tanstack/react-query';
import { api } from '@/lib/api';
import type { HeroSlideInput } from '@/lib/validations';
import type { HeroSlide } from '@/types';
import { adminCrud } from './crud';

export const heroSlideKeys = {
  all: ['hero-slides'] as const,
  public: () => [...heroSlideKeys.all, 'public'] as const,
  admin: () => [...heroSlideKeys.all, 'admin'] as const,
};

export const heroSlidesQueryOptions = () =>
  queryOptions({
    queryKey: heroSlideKeys.public(),
    queryFn: () => api.get('hero-slides').json<HeroSlide[]>(),
  });

export const adminHeroSlidesQueryOptions = () =>
  queryOptions({
    queryKey: heroSlideKeys.admin(),
    queryFn: () => api.get('admin/hero-slides').json<HeroSlide[]>(),
  });

export const heroSlideMutations = adminCrud<HeroSlide, HeroSlideInput>('hero-slides');
