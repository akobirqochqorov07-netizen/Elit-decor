import React from 'react';
import type { Metadata, Viewport } from 'next';
import { Inter, Playfair_Display } from 'next/font/google';
import '../styles/index.css';

const inter = Inter({ subsets: ['cyrillic', 'latin'], variable: '--font-inter' });
const playfair = Playfair_Display({ subsets: ['cyrillic', 'latin'], variable: '--font-playfair' });

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://elitdekor.uz';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'Elit Dekor — Ganch lepnin zavodi',
    template: '%s | Elit Dekor',
  },
  description: 'Elit Dekor — interyer va fasad uchun ganch mahsulotlari ishlab chiqaruvchi zavod.',
  icons: {
    icon: [{ url: '/favicon.ico', type: 'image/x-icon' }],
  },
  openGraph: {
    type: 'website',
    siteName: 'Elit Dekor',
    images: [{ url: '/images/rasm1.webp', width: 1200, height: 630, alt: 'Elit Dekor' }],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="uz" className={`${inter.variable} ${playfair.variable}`}>
      <body className="font-sans antialiased text-text bg-white">{children}</body>
    </html>
  );
}
