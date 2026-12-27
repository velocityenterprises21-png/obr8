'use client';
import { useEffect, useRef, useState } from 'react';
import type { ProductSummary } from '@/lib/types';
import { ProductCard } from './ProductCard';

const Arrow = ({ flip }: { flip?: boolean }) => (
  <svg width="20" height="16" viewBox="0 0 20 16" fill="none" stroke="currentColor" strokeWidth="2" className={flip ? 'rotate-180' : ''} aria-hidden>
    <path d="M0 8h18M11 1l7 7-7 7" />
  </svg>
);

export function ProductRow({ title, products }: { title: string; products: ProductSummary[] }) {
  const ref = useRef<HTMLUListElement>(null);
  const [edge, setEdge] = useState({ start: true, end: true });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => setEdge({
      start: el.scrollLeft < 8,
      end: el.scrollLeft + el.clientWidth > el.scrollWidth - 8,
    });
    update();
    el.addEventListener('scroll', update, { passive: true });
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => { el.removeEventListener('scroll', update); observer.disconnect(); };
  }, [products]);

  if (!products.length) return null;
  const move = (direction: 1 | -1) =>
    ref.current?.scrollBy({ left: direction * ref.current.clientWidth * 0.8, behavior: 'smooth' });

  return (
    <section aria-label={title} className="py-16 md:py-24">
      <div className="gutter flex items-end justify-between">
        <h2 className="display text-title">{title}</h2>
        {!(edge.start && edge.end) && (
          <div className="hidden md:flex">
            <button type="button" onClick={() => move(-1)} disabled={edge.start} aria-label="Previous products" className="flex size-12 items-center justify-center disabled:opacity-30"><Arrow flip /></button>
            <button type="button" onClick={() => move(1)} disabled={edge.end} aria-label="Next products" className="flex size-12 items-center justify-center disabled:opacity-30"><Arrow /></button>
          </div>
        )}
      </div>
      <ul ref={ref} className="no-scrollbar gutter mt-8 flex snap-x scroll-px-4 gap-2 overflow-x-auto md:scroll-px-8 md:gap-4 lg:scroll-px-12">
        {products.map((p) => (
          <li key={p.id} className="w-[68vw] shrink-0 snap-start sm:w-[40vw] lg:w-[23vw]">
            <ProductCard product={p} sizes="(min-width: 1024px) 23vw, (min-width: 640px) 40vw, 68vw" />
          </li>
        ))}
      </ul>
    </section>
  );
}
