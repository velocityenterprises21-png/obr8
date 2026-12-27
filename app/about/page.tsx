import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { site } from '@/lib/site';

export const metadata: Metadata = { title: 'About', description: `The story behind ${site.name}.`, alternates: { canonical: '/about' } };

export default function AboutPage() {
  return (
    <>
      <section className="on-dark relative flex min-h-[72svh] items-end bg-ink text-canvas">
        <Image src="/images/about-hero.jpg" alt="" fill priority sizes="100vw" className="object-cover" />
        <h1 className="display gutter relative pb-8 text-hero md:pb-12">About</h1>
      </section>

      <section className="gutter grid gap-8 py-16 md:grid-cols-2 md:py-32">
        <h2 className="display text-headline">Say it: O-brate</h2>
        <div className="max-w-lg space-y-6 text-lg">
          <p>{site.name} started with a simple idea. The clothes you wear while you build something should be built the same way.</p>
          <p>So we keep the range tight. A few heavy basics, cut clean, in colors that work together. No filler, and no logo louder than the person wearing it.</p>
        </div>
      </section>

      <section className="grid items-stretch md:grid-cols-2">
        <div className="relative aspect-[4/5] bg-surface">
          <Image src="/images/founder.jpg" alt={`Founder of ${site.name}`} fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
        </div>
        <div className="gutter flex flex-col justify-end bg-surface py-16">
          <h2 className="display text-title">From the founder</h2>
          <div className="mt-8 max-w-lg space-y-6 text-lg">
            <p>I build things for a living. Some worked, some did not, and every one of them started on the ground.</p>
            <p>That is what {site.slogan.toLowerCase()} means. It is not about where you stand today. It is about what you put in place next.</p>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-2">
        {['/images/editorial-1.jpg', '/images/editorial-2.jpg'].map((src) => (
          <div key={src} className="relative aspect-[4/5]">
            <Image src={src} alt="" fill sizes="50vw" className="object-cover" />
          </div>
        ))}
      </section>

      <section className="gutter py-24 md:py-32">
        <p className="display text-hero">{site.slogan}</p>
        <Link href="/collections/all" className="btn mt-8 px-12">Shop now</Link>
      </section>
    </>
  );
}
