'use client';
import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import type { Image as ProductImage } from '@/lib/types';

/** Swipeable on touch, with thumbnails from the md breakpoint. Remount with a key to reset it. */
export function Gallery({ images, title }: { images: ProductImage[]; title: string }) {
  const track = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const update = () => setIndex(Math.round(el.scrollLeft / Math.max(el.clientWidth, 1)));
    el.addEventListener('scroll', update, { passive: true });
    return () => el.removeEventListener('scroll', update);
  }, []);

  const show = (i: number) => {
    const el = track.current;
    el?.scrollTo({ left: Math.min(Math.max(i, 0), images.length - 1) * el.clientWidth, behavior: 'smooth' });
  };

  if (!images.length) return <div className="aspect-[4/5] bg-surface" />;

  return (
    <section aria-label="Product images" className="relative bg-surface">
      <div
        ref={track}
        tabIndex={0}
        aria-label={`Image ${index + 1} of ${images.length}. Use the arrow keys to browse.`}
        role="group"
        onKeyDown={(e) => {
          if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
          e.preventDefault();
          show(index + (e.key === 'ArrowRight' ? 1 : -1));
        }}
        className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto focus-visible:-outline-offset-4"
      >
        {images.map((image, i) => (
          <div key={image.url} className="relative aspect-[4/5] w-full shrink-0 snap-center">
            <Image src={image.url} alt={image.altText ?? title} fill priority={i === 0} sizes="(min-width: 768px) 64vw, 100vw" className="object-cover" />
          </div>
        ))}
      </div>

      {images.length > 1 && (
        <>
          <div className="absolute left-4 top-4 hidden max-h-[calc(100%-32px)] flex-col gap-2 overflow-y-auto p-1 md:flex">
            {images.map((image, i) => (
              <button
                key={image.url}
                type="button"
                onClick={() => show(i)}
                aria-label={`Show image ${i + 1}`}
                aria-current={i === index}
                className="relative h-20 w-16 shrink-0 bg-surface outline outline-1 outline-transparent hover:outline-muted aria-[current=true]:outline-2 aria-[current=true]:outline-ink"
              >
                <Image src={image.url} alt="" fill sizes="64px" className="object-cover" />
              </button>
            ))}
          </div>
          <div className="absolute inset-x-4 bottom-4 flex gap-1 md:hidden" aria-hidden>
            {images.map((image, i) => (
              <span key={image.url} className={`h-0.5 flex-1 ${i === index ? 'bg-ink' : 'bg-ink/20'}`} />
            ))}
          </div>
        </>
      )}
    </section>
  );
}
