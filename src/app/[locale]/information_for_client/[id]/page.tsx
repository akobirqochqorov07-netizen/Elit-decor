import React from 'react';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { Link } from '@/navigation';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import brand from '@/lib/brand';

type LocaleKey = 'uz' | 'ru' | 'en';

interface LegalDoc {
  title: Record<LocaleKey, string>;
  updated: string;
  sections: Record<LocaleKey, { heading: string; body: string }[]>;
}

const LEGAL_DOCS: Record<string, LegalDoc> = {
  '7951': {
    title: {
      uz: 'Maxfiylik siyosati',
      ru: 'Политика конфиденциальности',
      en: 'Privacy Policy',
    },
    updated: '2026-01-15',
    sections: {
      uz: [
        {
          heading: '1. Umumiy qoidalar',
          body: `${brand.name} foydalanuvchilarning shaxsiy ma'lumotlarini himoya qilishga jiddiy yondashadi. Sayt orqali yuborilgan ism, telefon raqami va elektron pochta manzili faqat murojaat va buyurtmalarni qayta ishlash uchun ishlatiladi.`,
        },
        {
          heading: "2. Ma'lumotlarni saqlash va xavfsizlik",
          body: `Taqdim etilgan ma'lumotlar uchinchi shaxslarga berilmaydi va sotilmaydi. Barcha so'rovlar himoyalangan server kanali orqali qayta ishlanadi.`,
        },
        {
          heading: '3. Aloqa',
          body: `Savollar bo'yicha biz bilan ${brand.phone} raqami yoki ${brand.email} elektron pochtasi orqali bog'lanishingiz mumkin.`,
        },
      ],
      ru: [
        {
          heading: '1. Общие положения',
          body: `Компания ${brand.name} серьёзно относится к защите персональных данных пользователей. Имя, номер телефона и email, переданные через формы сайта, используются исключительно для обработки обращений и заказов.`,
        },
        {
          heading: '2. Хранение и безопасность данных',
          body: `Персональные данные не передаются и не продаются третьим лицам. Все заявки передаются по защищённым каналам связи.`,
        },
        {
          heading: '3. Контакты',
          body: `По вопросам обработки данных вы можете связаться с нами по телефону ${brand.phone} или по адресу ${brand.email}.`,
        },
      ],
      en: [
        {
          heading: '1. General Provisions',
          body: `${brand.name} takes user privacy seriously. Your name, phone number, and email submitted via website forms are used solely to process inquiries and orders.`,
        },
        {
          heading: '2. Data Storage & Security',
          body: `Submitted personal data is never sold or shared with third parties. All requests are transmitted over secure channels.`,
        },
        {
          heading: '3. Contact',
          body: `For any privacy-related questions, please contact us at ${brand.phone} or ${brand.email}.`,
        },
      ],
    },
  },
  '1430021': {
    title: {
      uz: "Shaxsiy ma'lumotlarni qayta ishlashga rozilik va Cookie siyosati",
      ru: 'Согласие на обработку персональных данных и политика Cookie',
      en: 'Personal Data Processing & Cookie Policy',
    },
    updated: '2026-01-15',
    sections: {
      uz: [
        {
          heading: '1. Cookie fayllari',
          body: `Sayt foydalanuvchi tajribasini yaxshilash, til tanlovini va savat holatini saqlash uchun texnik cookie va localStorage/sessionStorage mexanizmlaridan foydalanadi.`,
        },
        {
          heading: "2. Shaxsiy ma'lumotlarga rozilik",
          body: `Saytdagi formalar orqali ariza yuborishda foydalanuvchi o'z ma'lumotlarini buyurtmani rasmiylashtirish va maslahat berish maqsadida qayta ishlashga rozilik bildiradi.`,
        },
      ],
      ru: [
        {
          heading: '1. Использование файлов Cookie',
          body: `Сайт использует технические cookie и хранилище браузера (localStorage/sessionStorage) для сохранения выбранного языка и содержимого корзины.`,
        },
        {
          heading: '2. Согласие на обработку данных',
          body: `Отправляя заявку через формы сайта, пользователь даёт согласие на обработку указанных контактных данных для оформления заказа и консультации.`,
        },
      ],
      en: [
        {
          heading: '1. Use of Cookies',
          body: `This website uses essential cookies and browser storage (localStorage/sessionStorage) to remember your language preference and shopping cart items.`,
        },
        {
          heading: '2. Data Processing Consent',
          body: `By submitting a form on this website, you consent to the processing of your contact details for order fulfillment and customer consultation.`,
        },
      ],
    },
  },
  '1812841': {
    title: {
      uz: "Yangiliklar va aksiyalarga obuna bo'lish roziligi",
      ru: 'Согласие на получение информационных рассылок',
      en: 'Marketing & Newsletter Consent',
    },
    updated: '2026-01-15',
    sections: {
      uz: [
        {
          heading: '1. Axborot xabarlari',
          body: `${brand.name} yangi kolleksiyalar, chegirmalar va maxsus takliflar haqida faqat foydalanuvchi roziligi bilan xabar yuboradi.`,
        },
        {
          heading: '2. Bekor qilish',
          body: `Istalgan vaqtda ${brand.email} manziliga murojaat qilib obunani bekor qilishingiz mumkin.`,
        },
      ],
      ru: [
        {
          heading: '1. Информационные уведомления',
          body: `${brand.name} направляет уведомления о новых коллекциях, акциях и специальных предложениях только при наличии согласия пользователя.`,
        },
        {
          heading: '2. Отказ от рассылки',
          body: `Вы можете отказаться от рассылки в любое время, написав на ${brand.email}.`,
        },
      ],
      en: [
        {
          heading: '1. Promotional Updates',
          body: `${brand.name} sends updates about new collections, promotions, and special offers only with your explicit consent.`,
        },
        {
          heading: '2. Opt-out',
          body: `You may unsubscribe at any time by contacting ${brand.email}.`,
        },
      ],
    },
  },
};

function getLocale(raw: string): LocaleKey {
  if (raw === 'ru' || raw === 'en') return raw;
  return 'uz';
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}): Promise<Metadata> {
  const { locale, id } = await params;
  const doc = LEGAL_DOCS[id];
  if (!doc) return {};
  const loc = getLocale(locale);
  return {
    title: `${doc.title[loc]} | ${brand.name}`,
    description: doc.sections[loc][0]?.body,
  };
}

export default async function LegalInfoPage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale, id } = await params;
  const doc = LEGAL_DOCS[id];
  if (!doc) {
    notFound();
  }
  const loc = getLocale(locale);
  const homeLabel = loc === 'ru' ? 'Главная' : loc === 'en' ? 'Home' : 'Bosh sahifa';

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 bg-white">
        <div className="container mx-auto px-4 py-10" style={{ maxWidth: '900px' }}>
          <nav className="flex items-center gap-2 text-sm text-gray-500 mb-6">
            <Link href="/" className="hover:text-green-600">
              {homeLabel}
            </Link>
            <span>/</span>
            <span className="text-gray-800">{doc.title[loc]}</span>
          </nav>

          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">{doc.title[loc]}</h1>
          <p className="text-xs text-gray-400 mb-8">{doc.updated}</p>

          <div className="space-y-6 text-gray-700 leading-relaxed">
            {doc.sections[loc].map((sec) => (
              <section key={sec.heading}>
                <h2 className="text-lg font-semibold text-gray-900 mb-2">{sec.heading}</h2>
                <p className="text-sm sm:text-base">{sec.body}</p>
              </section>
            ))}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
