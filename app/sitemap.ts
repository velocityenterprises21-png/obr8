import type { MetadataRoute } from 'next';
import { getCollectionHandles, getProductHandles } from '@/lib/shopify';
import { site } from '@/lib/site';

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [products, collections] = await Promise.all([getProductHandles(), getCollectionHandles()]);
  return [
    ...['', '/collections/all', '/about', '/contact', '/faq'].map((path) => ({ url: site.url + path })),
    ...collections.map((c) => ({ url: `${site.url}/collections/${c.handle}`, lastModified: c.updatedAt })),
    ...products.map((p) => ({ url: `${site.url}/products/${p.handle}`, lastModified: p.updatedAt })),
  ];
}
