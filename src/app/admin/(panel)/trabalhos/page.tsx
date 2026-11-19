import type { Metadata } from 'next';
import { WorksScreen } from '@/components/admin/screens/works';

export const metadata: Metadata = { title: 'Trabalhos' };

export default function Page() {
  return <WorksScreen />;
}
