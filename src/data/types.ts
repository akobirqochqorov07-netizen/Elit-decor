/**
 * src/data/types.ts
 * Umumiy katalog tiplari
 */

export type Bolim =
    | 'karnizlar'
    | 'bortkarnizlar'
    | 'naqshli-karnizlar'
    | 'rozetkalar'
    | 'burchaklar'
    | 'sredniklar'
    | 'frizlar'
    | 'porezkalar'
    | 'ramkalar'
    | 'kupollar';

export interface KarnizItem {
    bolim: Bolim;
    kod: string;
    korsatiladigan_kod: string;
    asl_kod?: string;
    katalog_slug: string;
    katalog_nomi: string;
    rasm_kok: string;
    rasm_oq: string;
    balandlik_nisbati: number;
    narx_pm: number | null;
    ombor_pm: number | null;
    balandlik_mm: number | null;
    kenglik_mm: number | null;
    eni_mm?: number | null;
    chuqurlik_mm?: number | null;
    diametr_mm?: number | null;
    birlik?: string;
    ogirlik_kg: number | null;
    material: string;
    uzunlik_m: number | null;
}

export interface KatalogInfo {
    id: number;
    slug: string;
    nomi: string;
    karnizlar_kodlari: string[];
}
