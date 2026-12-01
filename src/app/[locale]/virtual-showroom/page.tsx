import React from 'react';
import Header from '@/components/Header';
import VirtualShowroomViewer from '@/components/VirtualShowroomViewer';
import { getTranslations } from 'next-intl/server';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'VirtualShowroom' });
  return {
    title: `${t('hero_title')} | Elit Dekor`,
    description: t('description'),
  };
}

export default async function VirtualShowroomPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'VirtualShowroom' });

  return (
    <div className="h-dvh flex flex-col bg-neutral-950 overflow-hidden">
      <Header />

      <main className="relative flex-1 flex flex-col w-full min-h-0">
        <VirtualShowroomViewer
          title={t('hero_title')}
          loadingLabel={t('loading')}
        />
      </main>
    </div>
  );
}
