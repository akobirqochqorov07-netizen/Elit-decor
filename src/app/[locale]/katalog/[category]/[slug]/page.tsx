'use client';

import { use, Suspense } from 'react';
import { notFound } from 'next/navigation';
import KarnizCatalogListing from '@/components/karnizlar/KarnizCatalogListing';
import { isValidBolim } from '@/data/karnizlar';

export default function DynamicBolimKatalogPage({
    params,
}: {
    params: Promise<{ category: string; slug: string }>;
}) {
    const { category, slug } = use(params);
    if (!isValidBolim(category)) notFound();

    return (
        <Suspense fallback={<div className="min-h-screen bg-white" />}>
            <KarnizCatalogListing initialGroup={slug} bolim={category} />
        </Suspense>
    );
}
