import type { Metadata } from 'next';
import { SettingsScreen } from '@/components/admin/screens/settings';

export const metadata: Metadata = { title: 'Configurações' };

export default function Page() {
  return <SettingsScreen />;
}
