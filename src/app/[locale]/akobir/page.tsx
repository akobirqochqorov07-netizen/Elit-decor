import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { Kanit, Montserrat } from 'next/font/google';
import '../jack/jack.css';
import { UniversalPortfolioClient } from '@/components/akobir/UniversalPortfolioClient';
import type { AkobirLang } from '@/context/AkobirLangContext';

const kanit = Kanit({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700', '800', '900'],
  variable: '--font-kanit',
});

const montserrat = Montserrat({
  subsets: ['latin', 'cyrillic'],
  weight: ['300', '400', '500', '600', '700', '800', '900'],
  variable: '--font-montserrat',
});

export const metadata: Metadata = {
  title: {
    absolute: "Akobir Qo'chqorov — Business Analyst & Vibe Coder",
  },
  description:
    'Universal portfolio of Akobir Qochqorov — Business Analyst & Vibe Coder in Tashkent, Uzbekistan.',
};

function isValidLang(val?: string): val is AkobirLang {
  return val === 'uz' || val === 'ru' || val === 'en';
}

export default async function AkobirUniversalPortfolioPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const cookieStore = await cookies();
  const cookieLang = cookieStore.get('akobir-lang')?.value;
  const initialLang: AkobirLang = isValidLang(cookieLang)
    ? cookieLang
    : isValidLang(locale)
      ? locale
      : 'en';

  return (
    <div
      suppressHydrationWarning
      className={`${kanit.variable} ${montserrat.variable} akobir-root min-h-screen`}
      style={{
        overflowX: 'clip',
        backgroundColor: 'var(--bg-page)',
        color: 'var(--text-primary)',
      }}
    >
      <UniversalPortfolioClient initialLang={initialLang} />
    </div>
  );
}
