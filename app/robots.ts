import type { MetadataRoute } from 'next';
import { isDemo } from '@/lib/shopify';
import { site } from '@/lib/site';

export default function robots(): MetadataRoute.Robots {
  return isDemo
    ? { rules: { userAgent: '*', disallow: '/' } }
    : { rules: { userAgent: '*', allow: '/', disallow: '/api/' }, sitemap: `${site.url}/sitemap.xml` };
}
