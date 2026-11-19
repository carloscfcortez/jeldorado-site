import { queryOptions } from '@tanstack/react-query';
import { api } from '@/lib/api';
import type { TestimonialInput } from '@/lib/validations';
import type { Testimonial } from '@/types';
import { adminCrud } from './crud';

export const testimonialKeys = {
  all: ['testimonials'] as const,
  public: () => [...testimonialKeys.all, 'public'] as const,
  admin: () => [...testimonialKeys.all, 'admin'] as const,
};

export const testimonialsQueryOptions = () =>
  queryOptions({
    queryKey: testimonialKeys.public(),
    queryFn: () => api.get('testimonials').json<Testimonial[]>(),
  });

export const adminTestimonialsQueryOptions = () =>
  queryOptions({
    queryKey: testimonialKeys.admin(),
    queryFn: () => api.get('admin/testimonials').json<Testimonial[]>(),
  });

export const testimonialMutations = adminCrud<Testimonial, TestimonialInput>('testimonials');
