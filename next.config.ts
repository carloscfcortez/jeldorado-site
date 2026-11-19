import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      // Imagens enviadas pelo admin (Vercel Blob)
      { protocol: 'https', hostname: '*.public.blob.vercel-storage.com' },
    ],
    qualities: [70, 75, 85],
  },
};

export default nextConfig;
