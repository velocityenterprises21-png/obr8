/**
 * Shopify's CDN resizes product images and picks WebP or AVIF by itself.
 * That makes Next's own optimizer unnecessary, and a custom loader turns its
 * endpoint off.
 */
export default function imageLoader({ src, width }: { src: string; width: number }): string {
  if (src.startsWith('/')) return `${src}?w=${width}`; // local files are served as they are
  const url = new URL(src);
  url.searchParams.set('width', String(width));
  return url.toString();
}
