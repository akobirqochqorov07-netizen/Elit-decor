'use client';

import React, { Suspense, useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import { Link } from '@/navigation';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { useTranslations, useLocale } from 'next-intl';
import { useSearchParams } from 'next/navigation';
import {
  ALL_BOLIMLAR,
  getAllItems,
  getBolimNomi,
  getItemHref,
  getKatalogNomi,
  formatOlcham,
  getUnitLabel,
} from '@/data/karnizlar';

type Result = {
  title: string;
  subtitle?: string;
  href: string;
  type: string;
  imgSrc?: string;
  priceText?: string;
  searchText: string;
};

function SearchInner() {
  const t = useTranslations('SearchPage');
  const tNav = useTranslations('Header');
  const locale = useLocale();
  const searchParams = useSearchParams();
  const initial = searchParams.get('q') ?? '';
  const [query, setQuery] = useState(initial);
  const [results, setResults] = useState<Result[]>([]);
  const [searched, setSearched] = useState(false);

  const catalogItems: Result[] = useMemo(() => {
    const numLocale = locale === 'uz' ? 'uz-UZ' : locale === 'ru' ? 'ru-RU' : 'en-US';
    const currencyName = locale === 'uz' ? "so'm" : locale === 'ru' ? 'сум' : 'UZS';

    const sectionResults: Result[] = ALL_BOLIMLAR.map((bolim) => {
      const nomi = getBolimNomi(bolim, locale);
      const uzNomi = getBolimNomi(bolim, 'uz');
      const ruNomi = getBolimNomi(bolim, 'ru');
      const enNomi = getBolimNomi(bolim, 'en');
      return {
        title: nomi.kop,
        href: `/katalog/${bolim}/`,
        type: t('types.category'),
        searchText: `${bolim} ${uzNomi.kop} ${ruNomi.kop} ${enNomi.kop}`.toLowerCase(),
      };
    });

    const productResults: Result[] = getAllItems().map((item) => {
      const bolimNomi = getBolimNomi(item.bolim, locale);
      const katalogNomi = getKatalogNomi(item.katalog_slug, item.katalog_nomi, locale);
      const olcham = formatOlcham(item.balandlik_mm, item.kenglik_mm, item);
      const unit = getUnitLabel(item, locale);
      const priceText = item.narx_pm
        ? `${item.narx_pm.toLocaleString(numLocale)} ${currencyName}/${unit}`
        : undefined;
      const dimsRaw = [
        item.balandlik_mm,
        item.kenglik_mm,
        item.eni_mm,
        item.chuqurlik_mm,
        item.diametr_mm,
      ]
        .filter(Boolean)
        .join('x');
      const uzBolim = getBolimNomi(item.bolim, 'uz').kop;
      const ruBolim = getBolimNomi(item.bolim, 'ru').kop;
      const enBolim = getBolimNomi(item.bolim, 'en').kop;

      return {
        title: `${item.korsatiladigan_kod} — ${bolimNomi.birlik}`,
        subtitle: olcham !== '—' ? `${katalogNomi} · ${olcham}` : katalogNomi,
        href: getItemHref(item),
        type: bolimNomi.kop,
        imgSrc: item.rasm_kok,
        priceText,
        searchText: [
          item.kod,
          item.kod.replace(/[-_]/g, ''),
          item.korsatiladigan_kod,
          item.korsatiladigan_kod.replace(/[-_\s]/g, ''),
          item.asl_kod || '',
          (item.asl_kod || '').replace(/[-_\s]/g, ''),
          katalogNomi,
          item.katalog_nomi,
          uzBolim,
          ruBolim,
          enBolim,
          dimsRaw,
          olcham,
        ]
          .join(' ')
          .toLowerCase(),
      };
    });

    const pageResults: Result[] = [
      {
        title: tNav('catalog'),
        href: '/catalog/',
        type: t('types.category'),
        searchText: `${tNav('catalog')} katalog catalog каталог`.toLowerCase(),
      },
      {
        title: tNav('gallery'),
        href: '/gallery/',
        type: t('types.page'),
        searchText: `${tNav('gallery')} galereya gallery галерея`.toLowerCase(),
      },
      {
        title: tNav('virtual_showroom'),
        href: '/virtual-showroom/',
        type: t('types.page'),
        searchText: `${tNav('virtual_showroom')} showroom шоурум 3d`.toLowerCase(),
      },
      {
        title: tNav('about'),
        href: '/about/',
        type: t('types.page'),
        searchText: `${tNav('about')} biz haqimizda about о компании`.toLowerCase(),
      },
      {
        title: tNav('services'),
        href: '/services/',
        type: t('types.service'),
        searchText: `${tNav('services')} xizmatlar services услуги`.toLowerCase(),
      },
      {
        title: tNav('contacts'),
        href: '/contacts/',
        type: t('types.page'),
        searchText: `${tNav('contacts')} aloqa contacts контакты`.toLowerCase(),
      },
    ];

    return [...sectionResults, ...productResults, ...pageResults];
  }, [t, tNav, locale]);

  const runSearch = (raw: string) => {
    const q = raw.trim().toLowerCase();
    if (!q) {
      setResults([]);
      setSearched(false);
      return;
    }
    const qCompact = q.replace(/[-_\s]/g, '');
    setResults(
      catalogItems.filter(
        (item) =>
          item.searchText.includes(q) || (qCompact.length > 0 && item.searchText.includes(qCompact))
      )
    );
    setSearched(true);
  };

  useEffect(() => {
    if (initial.trim()) runSearch(initial);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initial, catalogItems]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    runSearch(query);
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1">
        <div className="container mx-auto px-4 py-8" style={{ maxWidth: '1200px' }}>
          <h1 className="text-3xl font-medium text-gray-800 mb-6">{t('title')}</h1>

          <form onSubmit={handleSearch} className="flex gap-3 mb-8">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t('placeholder')}
              className="flex-1 border border-gray-300 rounded px-4 py-3 text-sm outline-none focus:border-primary"
            />
            <button
              type="submit"
              className="bg-primary text-white px-6 py-3 rounded font-medium hover:bg-primary-dark transition-colors"
            >
              {t('submit_btn')}
            </button>
          </form>

          {searched && (
            <div>
              <p className="text-sm text-gray-500 mb-4">
                {t('found_count')}: {results.length} {t('results_suffix')}
              </p>
              {results.length === 0 ? (
                <div className="text-center py-12 text-gray-500">
                  <p className="text-lg mb-2">{t('empty_title')}</p>
                  <p className="text-sm">{t('empty_desc')}</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {results.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      className="flex items-center gap-4 p-3 sm:p-4 border border-gray-200 rounded-lg hover:border-accent hover:bg-gray-50 transition-colors"
                    >
                      {item.imgSrc && (
                        <div
                          className="relative w-16 h-12 rounded overflow-hidden flex-shrink-0"
                          style={{ backgroundColor: '#152f40' }}
                        >
                          <Image
                            src={item.imgSrc}
                            alt={item.title}
                            fill
                            sizes="64px"
                            className="object-contain p-1"
                          />
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded">
                            {item.type}
                          </span>
                          <span className="text-gray-900 font-medium">{item.title}</span>
                        </div>
                        {item.subtitle && (
                          <p className="text-xs text-gray-500 mt-1 truncate">{item.subtitle}</p>
                        )}
                      </div>
                      {item.priceText && (
                        <span className="text-xs sm:text-sm font-semibold text-[#152f40] whitespace-nowrap">
                          {item.priceText}
                        </span>
                      )}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={null}>
      <SearchInner />
    </Suspense>
  );
}
