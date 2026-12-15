import React from 'react';
import type { Metadata } from 'next';
import { NextIntlClientProvider } from 'next-intl';
import { getMessages } from 'next-intl/server';
import { DrawerProvider } from '@/context/DrawerContext';
import { CartProvider } from '@/context/CartContext';
import { FavoritesProvider } from '@/context/FavoritesContext';
import CartDrawer from '@/components/cart/CartDrawer';
import brand from '@/lib/brand';

const LOCALE_META: Record<string, { title: string; description: string }> = {
  uz: {
    title: 'Elit Dekor — Ganch lepnin zavodi',
    description:
      'Elit Dekor — interyer va fasad uchun gips va ganch mahsulotlarini ishlab chiqarish, yetkazib berish va montaj xizmatlari.',
  },
  ru: {
    title: 'Elit Dekor — Завод гипсовой лепнины',
    description:
      'Elit Dekor — производство, доставка и монтаж гипсовой лепнины для интерьера и фасада.',
  },
  en: {
    title: 'Elit Dekor — Architectural Gypsum Molding Factory',
    description:
      'Elit Dekor — manufacturing, delivery, and installation of architectural gypsum moldings for interiors and facades.',
  },
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const meta = LOCALE_META[locale] || LOCALE_META.uz;
  const canonical = locale === 'uz' ? '/' : `/${locale}`;

  return {
    title: {
      absolute: meta.title,
    },
    description: meta.description,
    alternates: {
      canonical,
      languages: {
        uz: '/',
        ru: '/ru',
        en: '/en',
      },
    },
    openGraph: {
      title: meta.title,
      description: meta.description,
      locale: locale === 'ru' ? 'ru_RU' : locale === 'en' ? 'en_US' : 'uz_UZ',
    },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}>) {
  const { locale } = await params;
  const messages = await getMessages();

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://elitdekor.uz';
  const orgJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: brand.name,
    url: siteUrl,
    logo: `${siteUrl}${brand.logo}`,
    telephone: brand.phone,
    email: brand.email,
    sameAs: [brand.social.telegram],
  };

  return (
    <NextIntlClientProvider messages={messages} locale={locale}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }}
      />
      <DrawerProvider>
        <CartProvider>
          <FavoritesProvider>
            {children}
            <CartDrawer />
          </FavoritesProvider>
        </CartProvider>
      </DrawerProvider>
    </NextIntlClientProvider>
  );
}
