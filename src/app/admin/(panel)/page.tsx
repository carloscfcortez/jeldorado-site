import type { Metadata } from 'next';
import { DashboardScreen } from '@/components/admin/screens/dashboard';

export const metadata: Metadata = { title: 'Painel' };

export default function Page() {
  return <DashboardScreen />;
}
