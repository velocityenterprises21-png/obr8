import type { Image, Money, ProductOption } from './types';

export function formatMoney({ amount, currencyCode }: Money): string {
  const value = Number(amount);
  return new Intl.NumberFormat('en', {
    style: 'currency',
    currency: currencyCode,
    currencyDisplay: 'narrowSymbol',
    ...(Number.isInteger(value) ? { minimumFractionDigits: 0 } : {}),
  }).format(value);
}

export const isColor = (name: string) => /^colou?rs?$/i.test(name.trim());
export const isSize = (name: string) => /size/i.test(name);
export const findOption = (options: ProductOption[], test: (name: string) => boolean) =>
  options.find((o) => test(o.name));

const NAMED: Record<string, string> = {
  black: '#111111', ink: '#111111', white: '#FFFFFF', bone: '#E4DFD3', cream: '#EFE8D8', sand: '#CDBFA6',
  grey: '#8C8C8C', gray: '#8C8C8C', ash: '#BDBDBD', charcoal: '#3A3A3A', stone: '#B5AFA4', brown: '#5A4334',
  navy: '#1C2740', blue: '#2E4F8F', red: '#A3262A', green: '#3D5A40', olive: '#5B5B3A', pink: '#D9A6AE',
};

/** Swatch color set in Shopify, else a match on the color's name. */
export function swatchColor(name: string, swatch: string | null): string {
  if (swatch) return swatch;
  const words = name.toLowerCase().split(/[^a-z]+/).reverse();
  return NAMED[words.find((w) => NAMED[w]) ?? ''] ?? '#F5F5F5';
}

/**
 * Images for one color. Images whose alt text names the color win; otherwise
 * the variant's own image goes first, followed by the rest.
 */
export function imagesForColor(images: Image[], color: string | undefined, variantImage: Image | null): Image[] {
  if (color) {
    const escaped = color.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const tagged = images.filter((i) => new RegExp(`\\b${escaped}\\b`, 'i').test(i.altText ?? ''));
    if (tagged.length) return tagged;
  }
  if (!variantImage) return images;
  return [variantImage, ...images.filter((i) => i.url !== variantImage.url)];
}
