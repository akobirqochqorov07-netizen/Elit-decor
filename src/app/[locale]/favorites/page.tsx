'use client';

import React from 'react';
import { useLocale } from 'next-intl';
import { Link } from '@/navigation';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import KarnizCard from '@/components/karnizlar/KarnizCard';
import { useFavorites } from '@/context/FavoritesContext';
import { getKarnizByKod, KarnizItem } from '@/data/karnizlar';

const TEXTS = {
  uz: {
    title: 'Sevimlilar',
    subtitle: 'Siz tanlagan va saqlagan modellar',
    clear: 'Hammasini tozalash',
    emptyTitle: 'Sevimlilar ro‘yxati bo‘sh',
    emptyDesc: 'Yoqqan modellardagi yurakcha tugmasini bosing — ular shu yerda saqlanadi.',
    toCatalog: 'Katalogga o‘tish',
    count: (n: number) => `${n} ta mahsulot`,
  },
  ru: {
    title: 'Избранное',
    subtitle: 'Сохранённые вами модели',
    clear: 'Очистить все',
    emptyTitle: 'Список избранного пуст',
    emptyDesc: 'Нажмите на сердечко на понравившейся модели — она появится здесь.',
    toCatalog: 'Перейти в каталог',
    count: (n: number) => `${n} товаров`,
  },
  en: {
    title: 'Favorites',
    subtitle: 'Models you have saved',
    clear: 'Clear all',
    emptyTitle: 'Your favorites list is empty',
    emptyDesc: 'Click the heart icon on any model you like to save it here.',
    toCatalog: 'Browse catalog',
    count: (n: number) => `${n} items`,
  },
};

export default function FavoritesPage() {
  const locale = useLocale();
  const txt = TEXTS[locale as keyof typeof TEXTS] ?? TEXTS.uz;
  const { favorites, clearFavorites } = useFavorites();

  const items = favorites
    .map((kod) => getKarnizByKod(kod))
    .filter((x): x is KarnizItem => Boolean(x));

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Header />
      <main className="flex-1 py-8 sm:py-12">
        <div className="mx-auto px-4 sm:px-6" style={{ maxWidth: '1200px' }}>
          <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-[#152f40]">{txt.title}</h1>
              <p className="text-sm text-gray-500 mt-1">
                {items.length > 0 ? txt.count(items.length) : txt.subtitle}
              </p>
            </div>
            {items.length > 0 && (
              <button
                type="button"
                onClick={clearFavorites}
                className="px-4 py-2 text-sm font-medium text-red-600 border border-red-200 rounded-lg hover:bg-red-50 transition-colors"
              >
                {txt.clear}
              </button>
            )}
          </div>

          {items.length === 0 ? (
            <div className="bg-white rounded-xl border border-gray-200 p-10 text-center max-w-lg mx-auto my-8">
              <div className="text-4xl mb-3" style={{ color: '#c9a46a' }}>
                ♡
              </div>
              <h2 className="text-lg font-semibold text-gray-900 mb-2">{txt.emptyTitle}</h2>
              <p className="text-sm text-gray-500 mb-6">{txt.emptyDesc}</p>
              <Link
                href="/catalog"
                className="inline-block px-6 py-2.5 rounded-lg text-sm font-semibold text-white transition-opacity hover:opacity-90"
                style={{ backgroundColor: '#152f40' }}
              >
                {txt.toCatalog}
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
              {items.map((item) => (
                <KarnizCard key={item.kod} item={item} />
              ))}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
