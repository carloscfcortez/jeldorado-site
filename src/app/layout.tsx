import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import type { ReactNode } from 'react';
import { Providers } from '@/components/providers';
import { SITE_URL } from '@/lib/utils';
import './globals.css';

const inter = localFont({
  src: './fonts/inter-latin-wght-normal.woff2',
  variable: '--font-inter',
  weight: '100 900',
  display: 'swap',
});

const lora = localFont({
  src: [
    { path: './fonts/lora-latin-wght-normal.woff2', weight: '400 700', style: 'normal' },
    { path: './fonts/lora-latin-wght-italic.woff2', weight: '400 700', style: 'italic' },
  ],
  variable: '--font-lora',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'J. Eldorado Marmoraria e Granitos',
    template: '%s | J. Eldorado Marmoraria',
  },
  icons: { icon: '/images/logo.png', apple: '/images/logo.png' },
};

export const viewport: Viewport = {
  themeColor: '#1f1e1b',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR" className={`${inter.variable} ${lora.variable}`}>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
