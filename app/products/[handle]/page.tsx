import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Accordion } from '@/components/Accordion';
import { ProductRow } from '@/components/ProductRow';
import { ProductView } from '@/components/ProductView';
import { Reviews } from '@/components/Reviews';
import { getProduct, getProductHandles, getRecommendations } from '@/lib/shopify';
import { defaultCare, shippingCopy, site } from '@/lib/site';
import type { Product } from '@/lib/types';

export const revalidate = 3600;

type Props = { params: Promise<{ handle: string }> };

export async function generateStaticParams() {
  return (await getProductHandles()).slice(0, 100).map(({ handle }) => ({ handle }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const product = await getProduct((await params).handle);
  if (!product) notFound();
  return {
    title: product.title,
    description: product.description.slice(0, 160) || site.description,
    alternates: { canonical: `/products/${product.handle}` },
    openGraph: { images: product.image ? [{ url: product.image.url, alt: product.image.altText ?? product.title }] : [] },
  };
}

function structuredData(p: Product) {
  const absolute = (url: string) => new URL(url, site.url).toString();
  const json = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: p.title,
    description: p.description,
    image: p.images.slice(0, 5).map((i) => absolute(i.url)),
    brand: { '@type': 'Brand', name: site.name },
    offers: {
      '@type': 'Offer',
      url: absolute(`/products/${p.handle}`),
      price: p.price.amount,
      priceCurrency: p.price.currencyCode,
      availability: `https://schema.org/${p.availableForSale ? 'InStock' : 'OutOfStock'}`,
    },
    ...(p.reviews.length && {
      aggregateRating: {
        '@type': 'AggregateRating',
        ratingValue: (p.reviews.reduce((n, r) => n + r.rating, 0) / p.reviews.length).toFixed(1),
        reviewCount: p.reviews.length,
      },
    }),
  };
  // Escaped so product text can never close the script tag.
  return JSON.stringify(json).replace(/</g, '\\u003c');
}

function Lines({ text }: { text: string }) {
  const lines = text.split('\n').map((l) => l.trim()).filter(Boolean);
  return lines.length > 1 ? <ul>{lines.map((l) => <li key={l}>{l}</li>)}</ul> : <p>{text}</p>;
}

export default async function ProductPage({ params }: Props) {
  const product = await getProduct((await params).handle);
  if (!product) notFound();
  const related = await getRecommendations(product.handle).catch((error) => {
    console.error('[recommendations]', error);
    return [];
  });

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: structuredData(product) }} />
      <ProductView key={product.id} product={product}>
        {(product.descriptionHtml || product.details) && (
          <Accordion title="Details" open>
            {/* Written by the store owner in Shopify admin */}
            {product.descriptionHtml && <div className="prose-body" dangerouslySetInnerHTML={{ __html: product.descriptionHtml }} />}
            {product.details && <Lines text={product.details} />}
          </Accordion>
        )}
        <Accordion title="Shipping & Returns">
          {shippingCopy.map((p) => <p key={p}>{p}</p>)}
        </Accordion>
        <Accordion title="Care"><Lines text={product.care ?? defaultCare} /></Accordion>
      </ProductView>
      <Reviews reviews={product.reviews} />
      <ProductRow title="You may also like" products={related} />
    </>
  );
}
