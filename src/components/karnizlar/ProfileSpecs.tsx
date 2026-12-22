'use client';

import React from 'react';
import { useTranslations, useLocale } from 'next-intl';
import profiles from '@/data/karniz-profil.json';
import bortProfiles from '@/data/bortkarniz-profil.json';
import extraProfiles from '@/data/extra-profil.json';
import moldingProfiles from '@/data/molding-profil.json';
import { getProfilSrc, getKarnizByKod, getUnitLabel } from '@/data/karnizlar';
import { MATERIAL_NAME, MIN_ORDER_PM } from '@/data/karniz-config';

interface Profile {
  w?: number | null; // chuqurlik (shift bo'ylab), mm
  h?: number | null; // balandlik (devor bo'ylab), mm
  eni?: number | null; // eni, mm
  diam?: number | null; // diametr, mm
  minOrder?: number | null;
  unit?: string;
  material?: string;
  weightKg?: number | null;
}

const NAVY = '#152f40';
const DRAWING_BG = '#fef6ee'; // dizayner chizmalarining fon rangi
const data = { ...profiles, ...bortProfiles, ...extraProfiles, ...moldingProfiles } as unknown as Record<
  string,
  Profile
>;

/** Texnik xususiyatlar: dizayner chizgan profil kesimi + o'lchamlar jadvali. */
export default function ProfileSpecs({ kod }: { kod: string }) {
  const t = useTranslations('ProductPage');
  const locale = useLocale();
  if (kod.startsWith('ramka-')) return null;
  const p = data[kod];
  if (!p) return null;

  const item = getKarnizByKod(kod);
  const unitLabel = item ? getUnitLabel(item, locale) : 'p.m.';

  const rows: { label: string; value: string }[] = [];

  if (p.minOrder !== undefined && p.minOrder !== null) {
    const minLabel =
      locale === 'ru'
        ? 'Минимальный заказ'
        : locale === 'en'
          ? 'Minimum order'
          : 'Minimal buyurtma';
    rows.push({ label: minLabel, value: `${p.minOrder} ${unitLabel}` });
  } else if (MIN_ORDER_PM !== null) {
    rows.push({ label: t('tech_min_order'), value: String(MIN_ORDER_PM) });
  }

  if (p.diam !== undefined && p.diam !== null) {
    const diamLabel =
      locale === 'ru' ? 'Диаметр, мм' : locale === 'en' ? 'Diameter, mm' : 'Diametr, mm';
    rows.push({ label: diamLabel, value: String(p.diam) });
  }

  if (p.eni !== undefined && p.eni !== null) {
    const eniLabel = locale === 'ru' ? 'Ширина, мм' : locale === 'en' ? 'Width, mm' : 'Eni, mm';
    rows.push({ label: eniLabel, value: String(p.eni) });
  }

  if (p.h !== undefined && p.h !== null) {
    rows.push({ label: t('tech_height'), value: String(p.h) });
  }

  if (p.w !== undefined && p.w !== null) {
    rows.push({ label: t('tech_depth'), value: String(p.w) });
  }

  if (p.weightKg !== undefined && p.weightKg !== null) {
    const weightLabel =
      locale === 'ru' ? 'Вес, кг' : locale === 'en' ? 'Weight, kg' : "Og'irligi, kg";
    rows.push({ label: weightLabel, value: String(p.weightKg) });
  }

  rows.push({ label: t('tech_material'), value: p.material || MATERIAL_NAME });

  const hasMinOrderFirst =
    (p.minOrder !== undefined && p.minOrder !== null) || MIN_ORDER_PM !== null;

  return (
    <section
      className="detail-specs mt-8 sm:mt-10 pt-6 sm:pt-8 border-t border-gray-200"
      aria-label={t('tech_title')}
    >
      <h2 className="font-sans text-xl sm:text-2xl font-bold text-gray-900 mb-5">
        {t('tech_title')}
      </h2>
      <div className="grid md:grid-cols-2 gap-5 md:gap-8 items-center">
        {/* Chizma */}
        <div
          className={`rounded-xl flex items-center justify-center overflow-hidden ${kod.startsWith('bortkarniz-') || kod.startsWith('karniz-') || kod.startsWith('molding-') ? 'p-0' : 'p-4'}`}
          style={{
            backgroundColor:
              kod.startsWith('bortkarniz-') || kod.startsWith('karniz-') || kod.startsWith('molding-') ? '#f8f3e6' : DRAWING_BG,
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={getProfilSrc(kod)}
            alt={`${t('tech_drawing')} ${kod}`}
            className={`block h-auto max-h-[420px] ${kod.startsWith('bortkarniz-') || kod.startsWith('karniz-') || kod.startsWith('molding-') ? 'w-full object-contain' : 'w-auto max-w-full'}`}
            loading="lazy"
          />
        </div>

        {/* Jadval */}
        <div className="flex flex-col text-[15px] sm:text-base overflow-hidden rounded-xl border border-gray-200">
          {rows.map((r, i) => (
            <div
              key={r.label}
              className="grid grid-cols-[1fr_auto] gap-4 px-4 sm:px-5 py-3.5"
              style={{
                backgroundColor:
                  i === 0 && hasMinOrderFirst ? NAVY : i % 2 === 0 ? '#f6f1e3' : '#fbf8ef',
                color: i === 0 && hasMinOrderFirst ? '#fff' : '#1f2937',
              }}
            >
              <span>{r.label}</span>
              <span className="font-semibold tabular-nums">{r.value}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
