import type { Metadata } from 'next';
import { MaterialsScreen } from '@/components/admin/screens/materials';

export const metadata: Metadata = { title: 'Materiais' };

export default function Page() {
  return <MaterialsScreen />;
}
