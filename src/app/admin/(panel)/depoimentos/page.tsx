import type { Metadata } from 'next';
import { TestimonialsScreen } from '@/components/admin/screens/testimonials';

export const metadata: Metadata = { title: 'Depoimentos' };

export default function Page() {
  return <TestimonialsScreen />;
}
