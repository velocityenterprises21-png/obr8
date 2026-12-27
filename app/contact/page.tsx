import type { Metadata } from 'next';
import Link from 'next/link';
import { ContactForm } from '@/components/ContactForm';
import { site } from '@/lib/site';

export const metadata: Metadata = { title: 'Contact', description: `Contact ${site.name}.`, alternates: { canonical: '/contact' } };

export default function ContactPage() {
  return (
    <div className="gutter grid gap-12 py-16 md:grid-cols-2 md:py-24">
      <div>
        <h1 className="display text-headline">Contact</h1>
        <p className="mt-8 max-w-md text-lg">Questions about an order, a return or a size. Include your order number if you have one.</p>
        <p className="mt-4 max-w-md">Many answers are already in the <Link href="/faq" className="link">FAQ</Link>.</p>
      </div>
      <ContactForm />
    </div>
  );
}
