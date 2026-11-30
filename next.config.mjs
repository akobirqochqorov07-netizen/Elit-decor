import { imageHosts } from './image-hosts.config.mjs';

import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin('./src/i18n.ts');

/** @type {import('next').NextConfig} */
const nextConfig = {
  distDir: process.env.DIST_DIR || '.next',

  typescript: {
    ignoreBuildErrors: false,
  },

  eslint: {
    ignoreDuringBuilds: true,
  },

  images: {
    remotePatterns: imageHosts,
    localPatterns: [
      {
        pathname: '/**',
      },
    ],
    minimumCacheTTL: 60,
    qualities: [75, 85, 90, 95, 98, 100],
  },

  async headers() {
    return [
      {
        source: '/videos/:all*(mp4|MP4|webm)',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
      {
        source: '/images/karnizlar/:all*(webp|png|jpg|jpeg)',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=0, must-revalidate',
          },
        ],
      },
    ];
  },
};

export default withNextIntl(nextConfig);