import type { Metadata } from 'next';
import { HeroSlidesScreen } from '@/components/admin/screens/hero-slides';

export const metadata: Metadata = { title: 'Banner da home' };

export default function Page() {
  return <HeroSlidesScreen />;
}
