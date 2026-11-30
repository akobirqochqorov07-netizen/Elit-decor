import { notFound } from 'next/navigation';
import ProductDetail from '@/components/karnizlar/ProductDetail';
import { isValidBolim } from '@/data/karnizlar';

export default async function DynamicProductDetailPage({
    params,
}: {
    params: Promise<{ category: string; slug: string; kod: string; locale: string }>;
}) {
    const { category, slug, kod } = await params;
    if (!isValidBolim(category)) notFound();

    return <ProductDetail slug={slug} kod={kod} bolim={category} />;
}
