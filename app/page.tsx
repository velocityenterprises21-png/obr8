import Image from 'next/image';
import Link from 'next/link';
import { ProductCard } from '@/components/ProductCard';
import { ProductRow } from '@/components/ProductRow';
import { getProducts } from '@/lib/shopify';
import { site } from '@/lib/site';

export const revalidate = 3600;

export default async function HomePage() {
  const [bestSellers, newArrivals] = await Promise.all([
    getProducts({ limit: 12 }),
    getProducts({ limit: 8, sort: 'CREATED_AT' }),
  ]);
  // Full rows only, so the grid never ends on a gap.
  const arrivals = newArrivals.slice(0, newArrivals.length >= 8 ? 8 : newArrivals.length >= 4 ? 4 : newArrivals.length);

  return (
    <>
      <section className="on-dark relative flex h-[calc(100svh-64px)] min-h-[560px] flex-col justify-end bg-ink text-canvas">
        <Image src="/images/hero.jpg" alt="" fill priority sizes="100vw" className="object-cover" />
        <div className="gutter relative pb-8 md:pb-12">
          <h1 className="display text-hero">{site.slogan}</h1>
          <Link href="/collections/all" className="btn mt-8 px-12">Shop now</Link>
        </div>
      </section>

      <ProductRow title="Best sellers" products={bestSellers} />

      <section className="relative flex min-h-[80svh] items-center justify-center overflow-hidden bg-surface py-16 md:py-24">
        <Image src="/images/campaign.jpg" alt="" fill sizes="100vw" className="object-cover" />
        <p className="display relative text-center text-hero">
          {site.slogan.split(' ').map((word) => <span key={word} className="block">{word}</span>)}
        </p>
      </section>

      {arrivals.length > 0 && (
        <section aria-labelledby="new" className="gutter py-16 md:py-24">
          <div className="flex items-end justify-between gap-4">
            <h2 id="new" className="display text-title">New arrivals</h2>
            <Link href="/collections/all" className="link shrink-0 text-sm font-semibold">Shop all</Link>
          </div>
          <ul className="mt-8 grid grid-cols-2 gap-x-2 gap-y-8 md:grid-cols-4 md:gap-x-4 md:gap-y-12">
            {arrivals.map((p) => (
              <li key={p.id}><ProductCard product={p} sizes="(min-width: 768px) 25vw, 50vw" /></li>
            ))}
          </ul>
        </section>
      )}

      <section className="gutter grid gap-8 bg-surface py-24 md:grid-cols-2 md:py-32">
        <h2 className="display text-headline">Nothing starts at the top</h2>
        <div className="max-w-lg self-end text-lg">
          <p>{site.name} is clothing for the work before the win. Heavy fabric, clean lines, one name on the chest. You build the rest.</p>
          <Link href="/about" className="link mt-8 inline-block font-semibold">Read our story</Link>
        </div>
      </section>
    </>
  );
}
