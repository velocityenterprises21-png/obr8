'use client';
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { useCart } from '@/lib/cart-store';
import { findOption, formatMoney, imagesForColor, isColor, isSize, swatchColor } from '@/lib/format';
import { site } from '@/lib/site';
import { sizeChartFor } from '@/lib/size-charts';
import type { Product } from '@/lib/types';
import { BackInStock } from './BackInStock';
import { Gallery } from './Gallery';
import { SizeChart } from './SizeChart';

/** Preselects the first color in stock and any option with one value. Size is left to the shopper. */
function initialSelection(product: Product): Record<string, string> {
  const first = product.variants.find((v) => v.availableForSale) ?? product.variants[0];
  return Object.fromEntries(
    product.options
      .filter((o) => first && (!isSize(o.name) || o.values.length === 1))
      .map((o) => [o.name, first.options[o.name]]),
  );
}

export function ProductView({ product, children }: { product: Product; children: ReactNode }) {
  const [selected, setSelected] = useState(() => initialSelection(product));
  const [chartOpen, setChartOpen] = useState(false);
  const [needsSize, setNeedsSize] = useState(false);
  const [adding, setAdding] = useState(false);

  const colorOption = findOption(product.options, isColor);
  const sizeOption = findOption(product.options, isSize);
  const color = colorOption && selected[colorOption.name];
  const size = sizeOption && selected[sizeOption.name];

  // Links such as /products/x?Color=Black&Size=M open on that variant.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const fromUrl = product.options.flatMap((o) => {
      const value = params.get(o.name);
      return o.values.some((v) => v.name === value) ? [[o.name, value as string]] : [];
    });
    if (fromUrl.length) setSelected((s) => ({ ...s, ...Object.fromEntries(fromUrl) }));
  }, [product]);

  const find = (selection: Record<string, string>) =>
    product.variants.find((v) => product.options.every((o) => v.options[o.name] === selection[o.name]));
  const variant = find(selected);
  const complete = product.options.every((o) => selected[o.name]);

  const images = useMemo(() => {
    const colorImage = colorOption && product.variants.find((v) => v.options[colorOption.name] === color && v.image)?.image;
    return imagesForColor(product.images, color, colorImage ?? null);
  }, [product, colorOption, color]);

  const choose = (name: string, value: string) => {
    const next = { ...selected, [name]: value };
    setSelected(next);
    setNeedsSize(false);
    window.history.replaceState(null, '', `?${new URLSearchParams(next)}`);
  };

  const add = async () => {
    if (!complete || !variant) {
      setNeedsSize(true);
      document.getElementById('size-options')?.scrollIntoView({ block: 'center', behavior: 'smooth' });
      return;
    }
    setAdding(true);
    await useCart.getState().add(variant.id);
    setAdding(false);
  };

  // Until a size is picked, show the price of the selected color.
  const priced = variant ?? product.variants.find((v) => !colorOption || v.options[colorOption.name] === color);
  const price = priced?.price ?? product.price;
  const compareAt = priced?.compareAtPrice;
  const onSale = compareAt && Number(compareAt.amount) > Number(price.amount);
  const where = size ? ` in ${size}` : '';

  let stockLine: string | null = null;
  if (variant?.availableForSale && variant.quantity !== null) {
    if (variant.quantity <= 0) stockLine = `Available on backorder${where}`;
    else if (variant.quantity <= site.lowStockThreshold) stockLine = `Only ${variant.quantity} left${where}`;
    else stockLine = `In stock${where}`;
  }

  return (
    <div className="md:grid md:grid-cols-[minmax(0,1fr)_minmax(352px,36%)]">
      <Gallery key={color ?? 'all'} images={images} title={product.title} />

      <div className="px-4 pb-8 pt-8 md:sticky md:top-16 md:self-start md:px-8 lg:px-12 lg:pt-12">
        <h1 className="display text-title">{product.title}</h1>
        <p className="mt-4 flex gap-3 text-lg tabular-nums">
          <span className="font-semibold">{formatMoney(price)}</span>
          {onSale && <s className="text-muted"><span className="sr-only">Was </span>{formatMoney(compareAt)}</s>}
        </p>

        {product.options.map((option) => {
          const forSize = option === sizeOption;
          const forColor = option === colorOption;
          return (
            <fieldset key={option.name} id={forSize ? 'size-options' : undefined} className="mt-8">
              <legend className="float-left text-sm">
                <span className="font-semibold">{option.name}</span>
                {!forSize && selected[option.name] && <span className="ml-2">{selected[option.name]}</span>}
              </legend>
              {forSize && (
                <button type="button" onClick={() => setChartOpen(true)} className="link float-right text-sm">Size chart</button>
              )}
              <div className={`clear-both pt-3 ${forSize ? 'grid grid-cols-4 gap-2' : 'flex flex-wrap gap-2'}`}>
                {option.values.map(({ name, swatch }) => {
                  const v = find({ ...selected, [option.name]: name });
                  const soldOut = forSize && !!v && !v.availableForSale;
                  const missing = forSize && !v && !!color;
                  const ring = 'has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2';
                  const input = (
                    <input
                      type="radio"
                      name={option.name}
                      value={name}
                      checked={selected[option.name] === name}
                      disabled={missing}
                      onChange={() => choose(option.name, name)}
                      aria-label={`${name}${soldOut ? ', sold out' : ''}`}
                      className="sr-only"
                    />
                  );
                  return forColor ? (
                    <label key={name} title={name} className={`cursor-pointer rounded border-2 border-transparent p-1 hover:border-muted has-[:checked]:border-ink ${ring}`}>
                      {input}
                      <span className="block size-10 border border-ink/20" style={{ backgroundColor: swatchColor(name, swatch) }} />
                    </label>
                  ) : (
                    <label
                      key={name}
                      className={`flex h-14 min-w-14 cursor-pointer items-center justify-center rounded border px-2 text-center text-sm font-semibold hover:border-ink has-[:checked]:border-ink has-[:checked]:bg-ink has-[:checked]:text-canvas has-[:disabled]:pointer-events-none has-[:disabled]:opacity-30 ${ring} ${soldOut ? 'sold-out border-muted text-muted' : 'border-muted'}`}
                    >
                      {input}
                      {name}
                    </label>
                  );
                })}
              </div>
            </fieldset>
          );
        })}

        {product.fitIndicator && (
          <p className="mt-4 inline-block rounded bg-surface px-3 py-2 text-sm font-semibold">{product.fitIndicator}</p>
        )}

        <div className="mt-4 min-h-6 text-sm" aria-live="polite">
          {needsSize ? <p className="font-semibold">Select a size to add this to your bag.</p> : stockLine && <p className="font-semibold">{stockLine}</p>}
        </div>

        <div className="mt-4">
          {complete && variant && !variant.availableForSale ? (
            <BackInStock key={variant.id} variantId={variant.id} label={[product.title, ...Object.values(selected)].join(' / ')} />
          ) : (
            <button type="button" onClick={add} disabled={adding || (complete && !variant)} className="btn h-16 w-full text-base">
              {complete && !variant ? 'Unavailable' : adding ? 'Adding' : 'Add to cart'}
            </button>
          )}
        </div>

        <div className="mt-8">{children}</div>
      </div>

      <SizeChart chart={sizeChartFor(product)} open={chartOpen} onClose={() => setChartOpen(false)} />
    </div>
  );
}
