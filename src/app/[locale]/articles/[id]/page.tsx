'use client';

import React, { use } from 'react';
import { useLocale } from 'next-intl';
import { Link } from '@/navigation';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import ContactForm from '@/components/ContactForm';

type LocaleKey = 'uz' | 'ru' | 'en';

interface LocalizedArticle {
  imgSrc: string;
  date: string;
  title: Record<LocaleKey, string>;
  paragraphs: Record<LocaleKey, string[]>;
}

const ARTICLES: Record<string, LocalizedArticle> = {
  '1606558': {
    imgSrc: '/images/galereya1/full/dekor-001.webp',
    date: '2024-01-15',
    title: {
      uz: "Interyerdagi gips moldinglar: makonni idrok etishni o'zgartiruvchi aksentlar",
      ru: 'Гипсовые молдинги в интерьере: акценты, которые меняют восприятие пространства',
      en: 'Gypsum moldings in the interior: accents that transform spatial perception',
    },
    paragraphs: {
      uz: [
        "Hech e'tibor berganmisiz, bir xil o'lchamdagi ikki xonadan biri kengroq va balandroq, ikkinchisi esa torroq ko'rinadi? Sir har doim ham rejalashtirish yoki mebelda emas.",
        "Gips moldinglar makonni idrok etishni o'zgartirishning eng samarali usullaridan biridir. Ular ko'zni yuqoriga yoki devor bo'ylab yo'naltiruvchi vizual chiziqlar hosil qiladi.",
        "Gorizontal moldinglar xonani kengroq ko'rsatadi, vertikal ramkalar esa shiftni balandroq qiladi. To'g'ri tanlangan profil interyerga ritm va tugallangan ko'rinish beradi.",
      ],
      ru: [
        'Вы когда-нибудь замечали, что одна комната кажется просторнее и выше, а другая — тесной, даже если их размеры одинаковы? Секрет не всегда в планировке или мебели.',
        'Гипсовые молдинги — это один из самых эффективных способов изменить восприятие пространства. Они создают визуальные линии, которые направляют взгляд вверх или вдоль стен.',
        'Горизонтальные молдинги визуально расширяют пространство, а вертикальные делают потолок выше. Правильно подобранный профиль создаёт ритм и структуру в интерьере.',
      ],
      en: [
        'Have you ever noticed that of two rooms of equal size, one feels higher and more spacious while the other feels cramped? The secret is not always in layout or furniture.',
        'Gypsum moldings are one of the most effective ways to reshape spatial perception. They create visual lines that guide the eye upward or along the walls.',
        'Horizontal moldings visually widen a room, while vertical panels elevate the ceiling line. Well-proportioned profiles bring rhythm and architectural balance.',
      ],
    },
  },
  '2': {
    imgSrc: '/images/galereya1/full/dekor-002.webp',
    date: '2024-01-10',
    title: {
      uz: 'Interyer uchun gips lepkani qanday tanlash kerak',
      ru: 'Как выбрать гипсовую лепнину для интерьера',
      en: 'How to choose gypsum architectural moldings for your interior',
    },
    paragraphs: {
      uz: [
        'Gips lepka tanlashda xona balandligi, yoritish va umumiy uslub asosiy mezon hisoblanadi. Baland shiftlar uchun kengroq va relyefli karnizlar mos keladi.',
        "Zamonaviy minimalizm va neoklassika interyerlarida silliq chiziqli bortkarnizlar hamda yashirin yoritish uchun mo'ljallangan profillar keng qo'llaniladi.",
        "Mutaxassislarimiz xonangiz o'lchamiga mos profilni tanlash va hisob-kitob qilishda bepul maslahat berishadi.",
      ],
      ru: [
        'При выборе гипсовой лепнины ключевыми факторами являются высота потолков, освещение и стиль помещения. Для высоких потолков подходят более широкие рельефные карнизы.',
        'В современных интерьерах и неоклассике популярны гладкие борткарнизы и профили под скрытую подсветку.',
        'Наши специалисты помогут подобрать оптимальный профиль и рассчитать точный метраж под ваш проект.',
      ],
      en: [
        'When selecting gypsum stucco, ceiling height, lighting, and interior style are the primary factors. Higher ceilings pair naturally with wider, detailed cornices.',
        'Modern and neoclassical spaces often feature clean-lined profiles and coving designed for indirect LED lighting.',
        'Our specialists can help you choose the right profile and calculate exact linear meterage for your project.',
      ],
    },
  },
  '3': {
    imgSrc: '/images/galereya1/full/dekor-003.webp',
    date: '2024-01-05',
    title: {
      uz: 'Gips va poliuretan: interyer uchun qaysi birini tanlash kerak',
      ru: 'Гипс или полиуретан: что выбрать для интерьера',
      en: 'Gypsum vs Polyurethane: which one to choose for interior design',
    },
    paragraphs: {
      uz: [
        "Tabiiy G-16 gipsi 100% ekologik toza, yonmaydigan va vaqt o'tishi bilan qisqarmaydigan materialdir. Poliuretan esa harorat o'zgarishida choklardan ajralishi mumkin.",
        "Gips buyumlari choklarsiz yagona monolit yuza hosil qiladi va istalgan rangga qayta bo'yalishi mumkin.",
        "Uzoq muddatli sifat, yong'in xavfsizligi va nafis ko'rinish uchun gips eng to'g'ri tanlovdir.",
      ],
      ru: [
        'Натуральный гипс Г-16 — это 100% экологичный, негорючий материал, который не даёт усадки со временем, в отличие от полиуретана.',
        'Гипсовые элементы монтируются с идеальной бесшовной стыковкой и легко перекрашиваются в любой оттенок.',
        'Если важны долговечность, пожарная безопасность и премиальный внешний вид — гипс остаётся лучшим выбором.',
      ],
      en: [
        'Natural G-16 gypsum is 100% eco-friendly, non-combustible, and dimensionally stable over decades, unlike polyurethane which can shrink at joints.',
        'Gypsum moldings allow seamless installation and can be repainted in any finish.',
        'For lasting durability, fire safety, and authentic architectural depth, gypsum is the superior choice.',
      ],
    },
  },
};

export default function ArticlePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const rawLocale = useLocale();
  const locale: LocaleKey = rawLocale === 'ru' || rawLocale === 'en' ? rawLocale : 'uz';

  const article = ARTICLES[id] || ARTICLES['1606558'];
  const homeLabel = locale === 'ru' ? 'Главная' : locale === 'en' ? 'Home' : 'Bosh sahifa';
  const blogLabel = locale === 'ru' ? 'Блог' : locale === 'en' ? 'Blog' : 'Maqolalar';
  const ctaTitle =
    locale === 'ru'
      ? 'Остались вопросы?'
      : locale === 'en'
        ? 'Have questions?'
        : 'Savollaringiz bormi?';
  const ctaDesc =
    locale === 'ru'
      ? 'Заполните форму и мы свяжемся с вами'
      : locale === 'en'
        ? 'Fill out the form and we will contact you'
        : "Formani to'ldiring, biz siz bilan bog'lanamiz";
  const dateLocale = locale === 'ru' ? 'ru-RU' : locale === 'en' ? 'en-US' : 'uz-UZ';

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1">
        <div className="container mx-auto px-4 py-8" style={{ maxWidth: '900px' }}>
          <nav className="flex items-center gap-2 text-sm text-gray-500 mb-6">
            <Link href="/" className="hover:text-green-600">
              {homeLabel}
            </Link>
            <span>/</span>
            <Link href="/articles/" className="hover:text-green-600">
              {blogLabel}
            </Link>
            <span>/</span>
            <span className="text-gray-800 truncate max-w-xs">{article.title[locale]}</span>
          </nav>

          <article>
            <h1 className="text-3xl font-medium text-gray-800 mb-4">{article.title[locale]}</h1>
            <p className="text-sm text-gray-400 mb-6">
              {new Date(article.date).toLocaleDateString(dateLocale)}
            </p>
            <img
              src={article.imgSrc}
              alt={article.title[locale]}
              className="w-full rounded object-cover mb-8"
              style={{ maxHeight: '400px', objectFit: 'cover' }}
            />

            <div className="prose max-w-none text-gray-700 leading-relaxed space-y-4">
              {article.paragraphs[locale].map((p, idx) => (
                <p key={idx}>{p}</p>
              ))}
            </div>
          </article>

          <div className="mt-12 border-t border-gray-100 pt-10">
            <h2 className="text-2xl font-medium text-gray-800 mb-2">{ctaTitle}</h2>
            <p className="text-gray-600 mb-6">{ctaDesc}</p>
            <ContactForm source={`Article ${id}`} />
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
