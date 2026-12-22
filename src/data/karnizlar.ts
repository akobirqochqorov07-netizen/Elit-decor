/**
 * src/data/karnizlar.ts
 *
 * Karnizlar va barcha katalog bo'limlari uchun ma'lumotlar qatlami.
 * Asosiy manba: public/images/<bolim>/katalog.json
 *
 * Narx / ombor / o'lcham maydonlari null bo'lishi mumkin —
 * UI "Narx so'rang" / "—" ko'rsatadi, lekin buzilmaydi.
 */

// ─── Tiplar ──────────────────────────────────────────────────────────────────
export type { Bolim, KarnizItem, KatalogInfo } from './types';
import type { Bolim, KarnizItem, KatalogInfo } from './types';

// ─── Raw JSON tipi ────────────────────────────────────────────────────────────

interface RawKatalog {
  id: number;
  slug: string;
  nomi: string;
  karnizlar: string[];
}

interface RawMahsulot {
  kod: string;
  katalog: string;
  papka: string;
  oq_fon: string;
  kok_fon: string;
  asl_oq: string;
  asl_kok: string;
  balandlik_nisbati: number;
}

interface RawJson {
  kataloglar: RawKatalog[];
  mahsulotlar: RawMahsulot[];
}

// ─── Statik import ──────────────────────────────────────────────────────────
import rawData from '../../public/images/karnizlar/katalog.json';
import { products } from './products';
import karnizProfilMap from './karniz-profil.json';

const raw = rawData as RawJson;
const profilMap = karnizProfilMap as Record<string, { w: number; h: number }>;

const productDataMap = new Map(products.map((p) => [p.slug, p]));

function toDisplayKod(kod: string): string {
  const match = kod.match(/karniz-(\d+)/);
  if (match) return `K-${match[1]}`;
  return kod.toUpperCase();
}

const mahsulotMap = new Map<string, RawMahsulot>();
for (const m of raw.mahsulotlar) {
  mahsulotMap.set(m.kod, m);
}

/** Barcha 83 ta karniz — texnik profil o'lchamlari va narxlari (1 sm = 2500 so'm) */
export const allKarnizlar: KarnizItem[] = raw.mahsulotlar.map((m) => {
  const pd = productDataMap.get(m.kod);
  const prof = profilMap[m.kod];
  const h = prof?.h ?? pd?.heightMm ?? null;
  const w = prof?.w ?? pd?.depthMm ?? null;
  const maxDim = h !== null && w !== null ? Math.max(h, w) : null;
  const narx_pm =
    maxDim !== null ? Math.round(((maxDim / 10) * 2500) / 500) * 500 : (pd?.pricePerMeter ?? null);

  return {
    bolim: 'karnizlar' as const,
    kod: m.kod,
    korsatiladigan_kod: toDisplayKod(m.kod),
    katalog_slug: m.papka,
    katalog_nomi: m.katalog,
    rasm_kok: `/images/karnizlar/${m.kok_fon}?v=5k1`,
    rasm_oq: `/images/karnizlar/${m.oq_fon}?v=5k1`,
    balandlik_nisbati: m.balandlik_nisbati,
    narx_pm,
    ombor_pm: null,
    balandlik_mm: h,
    kenglik_mm: w,
    chuqurlik_mm: w,
    birlik: 'p.m.',
    ogirlik_kg: pd?.weightKgPerM ?? null,
    material: pd?.material ?? 'Gips G-16',
    uzunlik_m: pd?.pieceLengthM ?? 2.0,
  };
});

/** Barcha 6 ta karniz katalog metadata */
export const allKataloglar: KatalogInfo[] = raw.kataloglar.map((k) => ({
  id: k.id,
  slug: k.slug,
  nomi: k.nomi,
  karnizlar_kodlari: k.karnizlar,
}));

// ─── Helper funksiyalar ────────────────────────────────────────────────────────

import { allBortkarnizlar, allBortkataloglar } from './bortkarnizlar';
import bortFileManifest from './bortkarniz-files.json';
import { EXTRA_SECTIONS } from './extra-bolimlar';
import extraFileManifest from './extra-files.json';

export const ALL_BOLIMLAR: Bolim[] = [
  'karnizlar',
  'bortkarnizlar',
  'naqshli-karnizlar',
  'rozetkalar',
  'burchaklar',
  'sredniklar',
  'frizlar',
  'porezkalar',
  'ramkalar',
  'kupollar',
  'moldinglar',
];

export function isValidBolim(val: string): val is Bolim {
  return (ALL_BOLIMLAR as string[]).includes(val);
}

export function getAllItems(): KarnizItem[] {
  const extraItems = Object.values(EXTRA_SECTIONS).flatMap((s) => s.items);
  return [...allKarnizlar, ...(allBortkarnizlar || []), ...extraItems];
}

export function getAllKataloglar(): KatalogInfo[] {
  const extraKats = Object.values(EXTRA_SECTIONS).flatMap((s) => s.kataloglar);
  return [...allKataloglar, ...(allBortkataloglar || []), ...extraKats];
}

/** Bo'lim bo'yicha mahsulotlar va guruhlar */
export function getBolimData(bolim: Bolim): { items: KarnizItem[]; kataloglar: KatalogInfo[] } {
  if (bolim === 'karnizlar') {
    return { items: allKarnizlar, kataloglar: allKataloglar };
  }
  if (bolim === 'bortkarnizlar') {
    return { items: allBortkarnizlar || [], kataloglar: allBortkataloglar || [] };
  }
  const extra = EXTRA_SECTIONS[bolim];
  if (extra) {
    return extra;
  }
  return { items: [], kataloglar: [] };
}

/** Bo'lim nomlari (UI uchun) */
export const BOLIM_NOMI_LOCALIZED: Record<
  string,
  Record<Bolim, { kop: string; birlik: string }>
> = {
  uz: {
    karnizlar: { kop: 'Karnizlar', birlik: 'Karniz' },
    bortkarnizlar: { kop: 'Bort_Karnizlar', birlik: 'Bort_Karniz' },
    'naqshli-karnizlar': { kop: 'Naqshli karnizlar', birlik: 'Naqshli karniz' },
    rozetkalar: { kop: 'Rozetkalar', birlik: 'Rozetka' },
    burchaklar: { kop: 'Burchaklar', birlik: 'Burchak' },
    sredniklar: { kop: 'Sredniklar', birlik: 'Srednik' },
    frizlar: { kop: 'Frizlar', birlik: 'Friz' },
    porezkalar: { kop: 'Porezkalar', birlik: 'Porezka' },
    ramkalar: { kop: 'Dekorativ ramkalar', birlik: 'Dekorativ ramka' },
    kupollar: { kop: 'Kupollar', birlik: 'Kupol' },
    moldinglar: { kop: 'Moldinglar', birlik: 'Molding' },
  },
  ru: {
    karnizlar: { kop: 'Карнизы', birlik: 'Карниз' },
    bortkarnizlar: { kop: 'Борт_Карнизы', birlik: 'Борт_Карниз' },
    'naqshli-karnizlar': { kop: 'Карнизы с рисунком', birlik: 'Карниз с рисунком' },
    rozetkalar: { kop: 'Розетки', birlik: 'Розетка' },
    burchaklar: { kop: 'Углы', birlik: 'Угол' },
    sredniklar: { kop: 'Средники', birlik: 'Средник' },
    frizlar: { kop: 'Фризы', birlik: 'Фриз' },
    porezkalar: { kop: 'Порезки', birlik: 'Порезка' },
    ramkalar: { kop: 'Декоративные рамки', birlik: 'Декоративная рамка' },
    kupollar: { kop: 'Купола', birlik: 'Купол' },
    moldinglar: { kop: 'Молдинги', birlik: 'Молдинг' },
  },
  en: {
    karnizlar: { kop: 'Cornices', birlik: 'Cornice' },
    bortkarnizlar: { kop: 'Bort_Karniz', birlik: 'Bort_Karniz' },
    'naqshli-karnizlar': { kop: 'Ornamental cornices', birlik: 'Ornamental cornice' },
    rozetkalar: { kop: 'Ceiling roses', birlik: 'Ceiling rose' },
    burchaklar: { kop: 'Corners', birlik: 'Corner' },
    sredniklar: { kop: 'Centerpieces', birlik: 'Centerpiece' },
    frizlar: { kop: 'Friezes', birlik: 'Frieze' },
    porezkalar: { kop: 'Carved borders', birlik: 'Carved border' },
    ramkalar: { kop: 'Decorative frames', birlik: 'Decorative frame' },
    kupollar: { kop: 'Domes', birlik: 'Dome' },
    moldinglar: { kop: 'Moldings', birlik: 'Molding' },
  },
};

export function getBolimNomi(bolim: Bolim, locale: string = 'uz'): { kop: string; birlik: string } {
  const loc = BOLIM_NOMI_LOCALIZED[locale] || BOLIM_NOMI_LOCALIZED.uz;
  return loc[bolim] || BOLIM_NOMI_LOCALIZED.uz[bolim] || { kop: bolim, birlik: bolim };
}

export const BOLIM_NOMI: Record<Bolim, { kop: string; birlik: string }> = BOLIM_NOMI_LOCALIZED.uz;

export const KATALOG_NOMI_LOCALIZED: Record<string, Record<string, string>> = {
  uz: {
    'katalog-1-katta': 'Katta profil',
    'katalog-2-orta-katta': "O'rta-katta profil",
    'katalog-3-orta': "O'rta profil",
    'katalog-4-orta-past': "O'rta-past profil",
    'katalog-5-ingichka': 'Ingichka profil',
    'katalog-6-juda-ingichka': 'Juda ingichka profil',
    'bortkatalog-1-katta': 'Katta profil',
    'bortkatalog-2-orta': "O'rta profil",
    'bortkatalog-3-ixcham': 'Ixcham profil',
    'nkatalog-1-katta': 'Katta profil',
    'nkatalog-2-orta': "O'rta profil",
    'nkatalog-3-ixcham': 'Ixcham profil',
    'rkatalog-1-komplekt': 'Komplekt rozetkalar',
    'rkatalog-2-klassik': 'Klassik rozetkalar',
    'bkatalog-1-katta': 'Katta burchaklar',
    'bkatalog-2-ixcham': 'Ixcham burchaklar',
    'skatalog-1-katta': 'Katta sredniklar',
    'skatalog-2-orta': "O'rta sredniklar",
    'fkatalog-1-asosiy': 'Klassik frizlar',
    'pkatalog-1-keng': 'Keng porezkalar',
    'pkatalog-2-ixcham': 'Ixcham porezkalar',
    'rmkatalog-1-asosiy': 'Dekorativ ramkalar',
    'kpkatalog-1-asosiy': 'Meʼmoriy kupollar',
    'mkatalog-1-katta': 'Katta profil',
    'mkatalog-2-orta': "O'rta profil",
    'mkatalog-3-ixcham': 'Ixcham profil',
  },
  ru: {
    'katalog-1-katta': 'Большой профиль',
    'katalog-2-orta-katta': 'Средне-большой профиль',
    'katalog-3-orta': 'Средний профиль',
    'katalog-4-orta-past': 'Средне-малый профиль',
    'katalog-5-ingichka': 'Узкий профиль',
    'katalog-6-juda-ingichka': 'Очень узкий профиль',
    'bortkatalog-1-katta': 'Большой профиль',
    'bortkatalog-2-orta': 'Средний профиль',
    'bortkatalog-3-ixcham': 'Компактный профиль',
    'nkatalog-1-katta': 'Большой профиль',
    'nkatalog-2-orta': 'Средний профиль',
    'nkatalog-3-ixcham': 'Компактный профиль',
    'rkatalog-1-komplekt': 'Комплектные розетки',
    'rkatalog-2-klassik': 'Классические розетки',
    'bkatalog-1-katta': 'Крупные углы',
    'bkatalog-2-ixcham': 'Компактные углы',
    'skatalog-1-katta': 'Крупные средники',
    'skatalog-2-orta': 'Средние средники',
    'fkatalog-1-asosiy': 'Классические фризы',
    'pkatalog-1-keng': 'Широкие порезки',
    'pkatalog-2-ixcham': 'Компактные порезки',
    'rmkatalog-1-asosiy': 'Декоративные рамки',
    'kpkatalog-1-asosiy': 'Архитектурные купола',
    'mkatalog-1-katta': 'Большой профиль',
    'mkatalog-2-orta': 'Средний профиль',
    'mkatalog-3-ixcham': 'Компактный профиль',
  },
  en: {
    'katalog-1-katta': 'Large profile',
    'katalog-2-orta-katta': 'Medium-large profile',
    'katalog-3-orta': 'Medium profile',
    'katalog-4-orta-past': 'Medium-small profile',
    'katalog-5-ingichka': 'Slim profile',
    'katalog-6-juda-ingichka': 'Extra-slim profile',
    'bortkatalog-1-katta': 'Large profile',
    'bortkatalog-2-orta': 'Medium profile',
    'bortkatalog-3-ixcham': 'Compact profile',
    'nkatalog-1-katta': 'Large profile',
    'nkatalog-2-orta': 'Medium profile',
    'nkatalog-3-ixcham': 'Compact profile',
    'rkatalog-1-komplekt': 'Composite roses',
    'rkatalog-2-klassik': 'Classic roses',
    'bkatalog-1-katta': 'Large corners',
    'bkatalog-2-ixcham': 'Compact corners',
    'skatalog-1-katta': 'Large centerpieces',
    'skatalog-2-orta': 'Medium centerpieces',
    'fkatalog-1-asosiy': 'Classic friezes',
    'pkatalog-1-keng': 'Wide carved borders',
    'pkatalog-2-ixcham': 'Compact carved borders',
    'rmkatalog-1-asosiy': 'Decorative frames',
    'kpkatalog-1-asosiy': 'Architectural domes',
    'mkatalog-1-katta': 'Large profile',
    'mkatalog-2-orta': 'Medium profile',
    'mkatalog-3-ixcham': 'Compact profile',
  },
};

export function getKatalogNomi(slug: string, fallback: string = '', locale: string = 'uz'): string {
  const loc = KATALOG_NOMI_LOCALIZED[locale] || KATALOG_NOMI_LOCALIZED.uz;
  return loc[slug] || fallback;
}

/** O'lchov birligini lokalizatsiya qilish */
export function getUnitLabel(item: KarnizItem, locale: string = 'uz'): string {
  const u = item.birlik || 'p.m.';
  if (locale === 'ru') {
    if (u === 'dona') return 'шт.';
    if (u === 'juft') return 'пар.';
    if (u === 'kompl.') return 'компл.';
    return 'п.м.';
  }
  if (locale === 'en') {
    if (u === 'dona') return 'pc.';
    if (u === 'juft') return 'pair';
    if (u === 'kompl.') return 'set';
    return 'l.m.';
  }
  if (u === 'dona') return 'dona';
  if (u === 'juft') return 'juft';
  if (u === 'kompl.') return 'kompl.';
  return 'p.m.';
}

/** Mahsulot sahifasi manzili */
export function getItemHref(item: KarnizItem): string {
  return `/katalog/${item.bolim}/${item.katalog_slug}/${item.kod}/`;
}

/** Galereya: 1-rasm: 3D render (ko'k/blur fon), 2-rasm: Iliq bej studiya foni */
export function getGallerySlides(item: KarnizItem): { thumb: string; full: string }[] {
  if (item.bolim === 'karnizlar') {
    return [
      { thumb: item.rasm_kok, full: `/images/karnizlar/_cutout/${item.kod}.webp?v=5k1` },
      { thumb: item.rasm_oq, full: `/images/karnizlar/_cutout/${item.kod}.webp?v=5k1` },
    ];
  }
  return [
    { thumb: item.rasm_kok, full: `/images/${item.bolim}/_cutout/${item.kod}.webp?v=5k1` },
    { thumb: item.rasm_oq, full: `/images/${item.bolim}/_cutout/${item.kod}.webp?v=5k1` },
  ];
}

/** Profil chizmasi rasmi */
export function getProfilSrc(kod: string): string {
  if (kod.startsWith('bortkarniz-')) return `/images/bortkarnizlar/_profil/${kod}.webp?v=5k1`;
  if (kod.startsWith('karniz-')) return `/images/karnizlar/_profil/${kod}.webp?v=5k1`;
  if (kod.startsWith('nkarniz-')) return `/images/naqshli-karnizlar/_profil/${kod}.webp`;
  if (kod.startsWith('rozetka-')) return `/images/rozetkalar/_profil/${kod}.webp`;
  if (kod.startsWith('burchak-')) return `/images/burchaklar/_profil/${kod}.webp`;
  if (kod.startsWith('srednik-')) return `/images/sredniklar/_profil/${kod}.webp`;
  if (kod.startsWith('friz-')) return `/images/frizlar/_profil/${kod}.webp`;
  if (kod.startsWith('porezka-')) return `/images/porezkalar/_profil/${kod}.webp`;
  if (kod.startsWith('ramka-')) return `/images/ramkalar/_profil/${kod}.webp`;
  if (kod.startsWith('kupol-')) return `/images/kupollar/_profil/${kod}.webp`;
  if (kod.startsWith('molding-')) return `/images/moldinglar/_profil/${kod}.webp?v=2`;
  return `/images/karnizlar/_profil/${kod}.webp`;
}

/** Slug bo'yicha katalog topish */
export function getKatalogBySlug(slug: string): KatalogInfo | undefined {
  return getAllKataloglar().find((k) => k.slug === slug);
}

/** Katalog slugiga tegishli karnizlar */
export function getKarnizlarByKatalog(slug: string): KarnizItem[] {
  const katalog = getKatalogBySlug(slug);
  if (!katalog) return [];
  const allItems = getAllItems();
  return katalog.karnizlar_kodlari
    .map((kod) => allItems.find((k) => k.kod === kod))
    .filter((k): k is KarnizItem => Boolean(k));
}

/** Kod bo'yicha karniz topish */
export function getKarnizByKod(kod: string): KarnizItem | undefined {
  return getAllItems().find((k) => k.kod === kod);
}

/** Katalogdagi eng arzon narx */
export function getMinNarx(slug: string): number | null {
  const items = getKarnizlarByKatalog(slug);
  const prices = items.map((k) => k.narx_pm).filter((p): p is number => p !== null);
  if (prices.length === 0) return null;
  return Math.min(...prices);
}

/** Mahsulot ichida oldingi/keyingi mahsulot */
export function getPrevNextInKatalog(
  katalogSlug: string,
  currentKod: string
): { prev: KarnizItem | null; next: KarnizItem | null } {
  const currentItem = getKarnizByKod(currentKod);
  const bolim: Bolim =
    currentItem?.bolim ?? (currentKod.startsWith('bortkarniz-') ? 'bortkarnizlar' : 'karnizlar');
  const items = getBolimData(bolim).items;
  if (items.length === 0) return { prev: null, next: null };

  const idx = items.findIndex((k) => k.kod === currentKod);
  if (idx === -1) return { prev: null, next: null };

  const prevIdx = (idx - 1 + items.length) % items.length;
  const nextIdx = (idx + 1) % items.length;

  return {
    prev: items[prevIdx],
    next: items[nextIdx],
  };
}

/** Narxni formatlash */
export function formatNarx(narx: number | null): string {
  if (narx === null) return "Narx so'rang";
  return `${narx.toLocaleString('uz-UZ')} so'm/p.m.`;
}

/** O'lchamni formatlash */
export function formatOlcham(
  balandlik: number | null,
  kenglik: number | null,
  item?: KarnizItem
): string {
  if (item) {
    if (item.diametr_mm && item.chuqurlik_mm) {
      return `Ø${item.diametr_mm}×${item.chuqurlik_mm} mm`;
    }
    if (item.eni_mm && item.balandlik_mm && item.chuqurlik_mm) {
      return `${item.eni_mm}×${item.balandlik_mm}×${item.chuqurlik_mm} mm`;
    }
  }
  if (balandlik === null || kenglik === null) return '—';
  return `${balandlik}×${kenglik} mm`;
}

function dkCode(kod: string): string | null {
  const bort = kod.match(/^bortkarniz-(\d+)/);
  if (bort) return `BK-${bort[1]}`;
  const molding = kod.match(/^molding-(\d+)/);
  if (molding) return `M-${molding[1]}`;
  const match = kod.match(/^karniz-(\d+)/);
  return match ? `DK-${match[1]}` : null;
}

// ─── 3D va yuklab olish fayllari ─────────────────────────────────────────────
import fileManifest from './karniz-files.json';
import moldingFileManifest from './molding-files.json';

interface KarnizFiles {
  model: boolean;
  formats: string[];
  orbit?: string;
  modelUrl?: string;
  externalUrls?: Record<string, string>;
}
const files: Record<string, KarnizFiles> = {
  ...(fileManifest as Record<string, KarnizFiles>),
  ...(bortFileManifest as Record<string, KarnizFiles>),
  ...(extraFileManifest as Record<string, KarnizFiles>),
  ...(moldingFileManifest as Record<string, KarnizFiles>),
};

/** 3D/CAD fayl URL — fayl bo'lmasa null (UI tugmani ko'rsatmaydi) */
export function getDownloadUrl(kod: string, ext: string): string | null {
  const entry = files[kod];
  if (!entry || !entry.formats.includes(ext)) return null;
  if (entry.externalUrls && entry.externalUrls[ext]) {
    return entry.externalUrls[ext];
  }
  const dk = dkCode(kod);
  if (!dk) return null;
  return `/products/${kod}/downloads/${dk}.${ext}`;
}

export function getModel3dOrbit(kod: string): string | undefined {
  if (files[kod]?.orbit) return files[kod]?.orbit;
  if (kod.startsWith('nkarniz-')) return '155deg 96deg auto';
  return undefined;
}

export function getModel3dOrientation(kod: string): string | undefined {
  if (kod.startsWith('bortkarniz-') || kod.startsWith('karniz-') || kod.startsWith('molding-'))
    return '0deg -90deg 0deg';
  return undefined;
}

export function getModel3dUrl(kod: string): string | null {
  const entry = files[kod];
  if (!entry?.model) return null;
  if (entry.modelUrl) return entry.modelUrl;
  return `/products/${kod}/model.glb?v=2k4`;
}
