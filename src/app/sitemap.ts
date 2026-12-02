import type { MetadataRoute } from 'next';
import { ALL_BOLIMLAR, getAllItems } from '@/data/karnizlar';

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://elitdekor.uz';
const LOCALES = ['uz', 'ru', 'en'] as const;

function localeUrl(locale: (typeof LOCALES)[number], path: string): string {
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  return locale === 'uz' ? `${BASE_URL}${cleanPath}` : `${BASE_URL}/${locale}${cleanPath}`;
}

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const entries: MetadataRoute.Sitemap = [];

  const staticPaths = [
    { path: '/', priority: 1.0, changeFrequency: 'weekly' as const },
    { path: '/catalog/', priority: 0.9, changeFrequency: 'weekly' as const },
    { path: '/katalog/', priority: 0.9, changeFrequency: 'weekly' as const },
    { path: '/about/', priority: 0.8, changeFrequency: 'monthly' as const },
    { path: '/services/', priority: 0.8, changeFrequency: 'monthly' as const },
    { path: '/gallery/', priority: 0.8, changeFrequency: 'weekly' as const },
    { path: '/virtual-showroom/', priority: 0.8, changeFrequency: 'monthly' as const },
    { path: '/articles/', priority: 0.7, changeFrequency: 'weekly' as const },
    { path: '/contacts/', priority: 0.8, changeFrequency: 'monthly' as const },
    { path: '/fasad/', priority: 0.7, changeFrequency: 'monthly' as const },
    { path: '/fibrogips/', priority: 0.7, changeFrequency: 'monthly' as const },
  ];

  for (const item of staticPaths) {
    for (const locale of LOCALES) {
      entries.push({
        url: localeUrl(locale, item.path),
        lastModified: now,
        changeFrequency: item.changeFrequency,
        priority: item.priority,
      });
    }
  }

  for (const bolim of ALL_BOLIMLAR) {
    for (const locale of LOCALES) {
      entries.push({
        url: localeUrl(locale, `/katalog/${bolim}/`),
        lastModified: now,
        changeFrequency: 'weekly',
        priority: 0.85,
      });
    }
  }

  for (const product of getAllItems()) {
    const productPath = `/katalog/${product.bolim}/${product.katalog_slug}/${product.kod}/`;
    for (const locale of LOCALES) {
      entries.push({
        url: localeUrl(locale, productPath),
        lastModified: now,
        changeFrequency: 'monthly',
        priority: 0.7,
      });
    }
  }

  return entries;
}
