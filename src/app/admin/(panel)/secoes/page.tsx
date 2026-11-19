import type { Metadata } from 'next';
import { SectionsScreen } from '@/components/admin/screens/sections';

export const metadata: Metadata = { title: 'Textos e seções' };

export default function Page() {
  return <SectionsScreen />;
}
