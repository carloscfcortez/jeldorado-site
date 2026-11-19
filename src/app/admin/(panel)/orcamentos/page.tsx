import type { Metadata } from 'next';
import { LeadsScreen } from '@/components/admin/screens/leads';

export const metadata: Metadata = { title: 'Orçamentos' };

export default function Page() {
  return <LeadsScreen />;
}
