/**
 * src/data/extra-bolimlar.ts
 *
 * Naqshli karnizlar, Rozetkalar, Burchaklar, Sredniklar, Frizlar, Ramkalar, Kupollar
 * ma'lumotlar qatlami.
 */
import type { Bolim, KarnizItem, KatalogInfo } from './types';

import nkarnizData from '../../public/images/naqshli-karnizlar/katalog.json';
import rozetkaData from '../../public/images/rozetkalar/katalog.json';
import burchakData from '../../public/images/burchaklar/katalog.json';
import srednikData from '../../public/images/sredniklar/katalog.json';
import frizData from '../../public/images/frizlar/katalog.json';
import porezkaData from '../../public/images/porezkalar/katalog.json';
import ramkaData from '../../public/images/ramkalar/katalog.json';
import kupolData from '../../public/images/kupollar/katalog.json';
import moldingData from '../../public/images/moldinglar/katalog.json';

interface RawExtraMahsulot {
  kod: string;
  korsatiladigan_kod: string;
  asl_kod?: string;
  katalog: string;
  papka: string;
  kok_fon: string;
  oq_fon: string;
  balandlik_mm: number | null;
  kenglik_mm: number | null;
  eni_mm?: number | null;
  chuqurlik_mm?: number | null;
  diametr_mm?: number | null;
  birlik?: string;
  uzunlik_m: number | null;
  ogirlik_kg: number | null;
  material: string;
  narx_pm: number | null;
}

interface RawExtraJson {
  kataloglar: { id: number; slug: string; nomi: string; karnizlar: string[] }[];
  mahsulotlar: RawExtraMahsulot[];
}

function buildExtraSection(
  bolim: Bolim,
  raw: RawExtraJson
): { items: KarnizItem[]; kataloglar: KatalogInfo[] } {
  const items: KarnizItem[] = (raw.mahsulotlar || []).map((m) => ({
    bolim,
    kod: m.kod,
    korsatiladigan_kod: m.korsatiladigan_kod,
    asl_kod: m.asl_kod,
    katalog_slug: m.papka,
    katalog_nomi: m.katalog,
    rasm_kok: `/images/${bolim}/${m.kok_fon}`,
    rasm_oq: `/images/${bolim}/${m.oq_fon}`,
    balandlik_nisbati: 0.75,
    narx_pm: m.narx_pm,
    ombor_pm: null,
    balandlik_mm: m.balandlik_mm,
    kenglik_mm: m.kenglik_mm,
    eni_mm: m.eni_mm ?? null,
    chuqurlik_mm: m.chuqurlik_mm ?? null,
    diametr_mm: m.diametr_mm ?? null,
    birlik: m.birlik ?? 'p.m.',
    ogirlik_kg: m.ogirlik_kg ?? null,
    material: m.material || 'Gips G-16',
    uzunlik_m: m.uzunlik_m,
  }));

  const kataloglar: KatalogInfo[] = (raw.kataloglar || []).map((k) => ({
    id: k.id,
    slug: k.slug,
    nomi: k.nomi,
    karnizlar_kodlari: k.karnizlar || [],
  }));

  return { items, kataloglar };
}

export const EXTRA_SECTIONS: Record<
  Exclude<Bolim, 'karnizlar' | 'bortkarnizlar'>,
  { items: KarnizItem[]; kataloglar: KatalogInfo[] }
> = {
  'naqshli-karnizlar': buildExtraSection('naqshli-karnizlar', nkarnizData as RawExtraJson),
  rozetkalar: buildExtraSection('rozetkalar', rozetkaData as RawExtraJson),
  burchaklar: buildExtraSection('burchaklar', burchakData as RawExtraJson),
  sredniklar: buildExtraSection('sredniklar', srednikData as RawExtraJson),
  frizlar: buildExtraSection('frizlar', frizData as RawExtraJson),
  porezkalar: buildExtraSection('porezkalar', porezkaData as RawExtraJson),
  ramkalar: buildExtraSection('ramkalar', ramkaData as RawExtraJson),
  kupollar: buildExtraSection('kupollar', kupolData as RawExtraJson),
  moldinglar: buildExtraSection('moldinglar', moldingData as RawExtraJson),
};

export const allNaqshliKarnizlar = EXTRA_SECTIONS['naqshli-karnizlar'].items;
export const allRozetkalar = EXTRA_SECTIONS.rozetkalar.items;
export const allBurchaklar = EXTRA_SECTIONS.burchaklar.items;
export const allSredniklar = EXTRA_SECTIONS.sredniklar.items;
export const allFrizlar = EXTRA_SECTIONS.frizlar.items;
export const allPorezkalar = EXTRA_SECTIONS.porezkalar.items;
export const allRamkalar = EXTRA_SECTIONS.ramkalar.items;
export const allKupollar = EXTRA_SECTIONS.kupollar.items;
export const allMoldinglar = EXTRA_SECTIONS.moldinglar.items;
