'use client';
import { useEffect, useMemo, useState } from 'react';
import { isColor, isSize, swatchColor } from '@/lib/format';
import type { ProductSummary } from '@/lib/types';
import { ProductCard } from './ProductCard';

type Facet = 'size' | 'color' | 'fit';
type Filters = Record<Facet, string[]>;
type Sort = 'new' | 'price' | 'best';

const FACETS: { key: Facet; label: string }[] = [
  { key: 'size', label: 'Size' },
  { key: 'color', label: 'Color' },
  { key: 'fit', label: 'Fit' },
];
const NONE: Filters = { size: [], color: [], fit: [] };
const PAGE = 24;
const SIZE_ORDER = ['XXS', 'XS', 'S', 'M', 'L', 'XL', 'XXL', '2XL', '3XL', '4XL'];

const sizeRank = (s: string) => {
  const i = SIZE_ORDER.indexOf(s.toUpperCase());
  if (i >= 0) return i;
  return Number.isNaN(parseFloat(s)) ? 1000 : 100 + parseFloat(s);
};
const valueOf = (options: Record<string, string>, test: (name: string) => boolean) =>
  Object.entries(options).find(([name]) => test(name))?.[1];

/** One available variant must match the size and the color together. */
function matches(p: ProductSummary, f: Filters): boolean {
  if (f.fit.length && !(p.fit && f.fit.includes(p.fit))) return false;
  if (!f.size.length && !f.color.length) return true;
  return p.variants.some((v) => {
    if (!v.availableForSale) return false;
    const size = valueOf(v.options, isSize);
    const color = valueOf(v.options, isColor);
    return (!f.size.length || (!!size && f.size.includes(size))) && (!f.color.length || (!!color && f.color.includes(color)));
  });
}

export function CollectionView({ title, description, products }: { title: string; description: string; products: ProductSummary[] }) {
  const [filters, setFilters] = useState<Filters>(NONE);
  const [sort, setSort] = useState<Sort>('new');
  const [limit, setLimit] = useState(PAGE);
  const [ready, setReady] = useState(false);

  // Filters live in the URL, so they survive a refresh, sharing and the back button.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setFilters({ size: params.getAll('size'), color: params.getAll('color'), fit: params.getAll('fit') });
    const s = params.get('sort');
    if (s === 'price' || s === 'best') setSort(s);
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    const params = new URLSearchParams();
    FACETS.forEach(({ key }) => filters[key].forEach((v) => params.append(key, v)));
    if (sort !== 'new') params.set('sort', sort);
    const query = params.toString();
    window.history.replaceState(null, '', query ? `?${query}` : window.location.pathname);
  }, [filters, sort, ready]);

  const choices = useMemo(() => {
    const size = new Set<string>();
    const color = new Map<string, string>();
    const fit = new Set<string>();
    for (const p of products) {
      if (p.fit) fit.add(p.fit);
      for (const o of p.options) {
        if (isSize(o.name)) o.values.forEach((v) => size.add(v.name));
        if (isColor(o.name)) o.values.forEach((v) => color.has(v.name) || color.set(v.name, swatchColor(v.name, v.swatch)));
      }
    }
    return {
      size: [...size].sort((a, b) => sizeRank(a) - sizeRank(b)).map((name) => ({ name, swatch: null })),
      color: [...color].map(([name, swatch]) => ({ name, swatch })),
      fit: [...fit].sort().map((name) => ({ name, swatch: null })),
    };
  }, [products]);

  const visible = useMemo(() => {
    const list = products.filter((p) => matches(p, filters)); // arrives in best-selling order
    if (sort === 'new') list.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    if (sort === 'price') list.sort((a, b) => Number(a.price.amount) - Number(b.price.amount));
    return list;
  }, [products, filters, sort]);

  const toggle = (key: Facet, value: string) => {
    setLimit(PAGE);
    setFilters((f) => ({ ...f, [key]: f[key].includes(value) ? f[key].filter((v) => v !== value) : [...f[key], value] }));
  };
  const active = FACETS.reduce((n, { key }) => n + filters[key].length, 0);
  const facets = FACETS.filter(({ key }) => choices[key].length > 1);
  const clear = () => { setLimit(PAGE); setFilters(NONE); };

  const groups = facets.map(({ key, label }) => (
    <fieldset key={key}>
      <legend className="text-sm font-semibold uppercase">{label}</legend>
      <div className="mt-4 flex flex-wrap gap-2">
        {choices[key].map(({ name, swatch }) => (
          <label
            key={name}
            className="flex h-10 min-w-12 cursor-pointer items-center justify-center gap-2 rounded border border-muted px-3 text-sm hover:border-ink has-[:checked]:border-ink has-[:checked]:bg-ink has-[:checked]:text-canvas has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2"
          >
            <input type="checkbox" className="sr-only" checked={filters[key].includes(name)} onChange={() => toggle(key, name)} />
            {swatch && <span className="size-4 border border-muted" style={{ backgroundColor: swatch }} aria-hidden />}
            {name}
          </label>
        ))}
      </div>
    </fieldset>
  ));

  return (
    <div className="gutter pb-24 pt-8 md:pt-12">
      <h1 className="display text-headline">{title}</h1>
      {description && <p className="mt-4 max-w-xl">{description}</p>}

      <div className="sticky top-16 z-20 mt-8 flex h-14 items-center justify-between gap-4 bg-canvas text-sm">
        <p role="status">{visible.length} {visible.length === 1 ? 'product' : 'products'}</p>
        <label className="flex items-center gap-2 font-semibold">
          Sort
          <select value={sort} onChange={(e) => setSort(e.target.value as Sort)} className="h-10 rounded border border-muted bg-canvas px-2 font-normal">
            <option value="new">New</option>
            <option value="price">Price low → high</option>
            <option value="best">Best selling</option>
          </select>
        </label>
      </div>

      <div className={facets.length ? 'lg:grid lg:grid-cols-[224px_1fr] lg:gap-12' : ''}>
        {facets.length > 0 && (
          <div>
            <details className="group mb-6 border-y border-surface lg:hidden">
              <summary className="flex h-14 cursor-pointer items-center justify-between text-sm font-semibold uppercase">
                Filter{active > 0 && ` (${active})`}
                <span className="text-xl font-normal group-open:rotate-45" aria-hidden>+</span>
              </summary>
              <div className="space-y-8 pb-8 pt-2">
                {groups}
                {active > 0 && <button type="button" onClick={clear} className="link text-sm">Clear filters</button>}
              </div>
            </details>
            <div className="sticky top-32 hidden space-y-8 lg:block">
              {groups}
              {active > 0 && <button type="button" onClick={clear} className="link text-sm">Clear filters</button>}
            </div>
          </div>
        )}

        <div>
          {visible.length > 0 ? (
            <ul className="grid grid-cols-2 gap-x-2 gap-y-8 md:grid-cols-3 md:gap-x-4 md:gap-y-12">
              {visible.slice(0, limit).map((p, i) => (
                <li key={p.id}>
                  <ProductCard product={p} priority={i < 3} sizes="(min-width: 1024px) 27vw, (min-width: 768px) 33vw, 50vw" />
                </li>
              ))}
            </ul>
          ) : (
            <div className="py-16">
              <h2 className="display text-title">{active ? 'No match' : 'Nothing here yet'}</h2>
              <p className="mt-4">{active ? 'No product in stock has this combination.' : 'New product is on the way.'}</p>
              {active > 0 && <button type="button" onClick={clear} className="btn mt-8">Clear filters</button>}
            </div>
          )}
          {visible.length > limit && (
            <button type="button" onClick={() => setLimit((n) => n + PAGE)} className="btn mx-auto mt-16 flex">Load more</button>
          )}
        </div>
      </div>
    </div>
  );
}
