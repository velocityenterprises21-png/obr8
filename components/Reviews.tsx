import Image from 'next/image';
import type { Review } from '@/lib/types';

function Stars({ rating }: { rating: number }) {
  return (
    <span role="img" aria-label={`${rating} out of 5`} className="relative inline-block text-lg leading-none">
      <span className="text-ink/20" aria-hidden>★★★★★</span>
      <span className="absolute inset-0 overflow-hidden whitespace-nowrap" style={{ width: `${rating * 20}%` }} aria-hidden>★★★★★</span>
    </span>
  );
}

const formatDate = (date: string) => {
  const d = new Date(date);
  return Number.isNaN(d.getTime()) ? null : d.toLocaleDateString('en', { dateStyle: 'medium', timeZone: 'UTC' });
};

export function Reviews({ reviews }: { reviews: Review[] }) {
  if (!reviews.length) return null;
  const average = reviews.reduce((n, r) => n + r.rating, 0) / reviews.length;
  return (
    <section id="reviews" aria-labelledby="reviews-title" className="gutter pt-16 md:pt-24">
      <h2 id="reviews-title" className="display text-title">Reviews</h2>
      <p className="mt-4 flex items-center gap-2 text-sm">
        <Stars rating={average} /> {average.toFixed(1)} from {reviews.length} {reviews.length === 1 ? 'review' : 'reviews'}
      </p>
      <ul className="mt-8 grid gap-x-4 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
        {reviews.map((r) => (
          <li key={r.id}>
            {r.photo && (
              <div className="relative mb-4 aspect-square bg-surface">
                <Image src={r.photo.url} alt={r.photo.altText ?? `Photo from ${r.author}`} fill sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" className="object-cover" />
              </div>
            )}
            <Stars rating={r.rating} />
            <p className="mt-2 max-w-prose">{r.body}</p>
            <p className="mt-4 text-sm font-semibold">{r.author}</p>
            <p className="text-sm text-muted">{[r.size && `Bought ${r.size}`, r.date && formatDate(r.date)].filter(Boolean).join(', ')}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
