import type { Metadata } from 'next';
import Link from 'next/link';
import { Accordion } from '@/components/Accordion';
import { faq, site } from '@/lib/site';

export const metadata: Metadata = {
  title: 'FAQ', description: `Shipping, returns, sizing and order tracking at ${site.name}.`, alternates: { canonical: '/faq' },
};

export default function FaqPage() {
  return (
    <div className="gutter py-16 md:py-24">
      <h1 className="display text-headline">FAQ</h1>
      <div className="mt-12 space-y-16 md:mt-16">
        {faq.map((section) => (
          <section key={section.id} id={section.id} className="grid gap-4 md:grid-cols-[1fr_2fr] md:gap-8">
            <h2 className="display text-title">{section.title}</h2>
            <div>
              {section.items.map((item) => <Accordion key={item.q} title={item.q}><p>{item.a}</p></Accordion>)}
            </div>
          </section>
        ))}
      </div>
      <Link href="/contact" className="btn mt-16">Contact us</Link>
    </div>
  );
}
