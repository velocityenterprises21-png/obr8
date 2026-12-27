'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useCart } from '@/lib/cart-store';
import { site } from '@/lib/site';
import type { NavLink } from '@/lib/types';
import { Panel } from './Panel';

export function Header({ links }: { links: NavLink[] }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();
  const count = useCart((s) => s.cart?.totalQuantity ?? 0);
  const { open, load } = useCart.getState();

  useEffect(() => { load(); }, [load]);
  useEffect(() => { setMenuOpen(false); }, [pathname]);

  const extra = [{ title: 'About', href: '/about' }, { title: 'FAQ', href: '/faq' }, { title: 'Contact', href: '/contact' }]
    .filter((l) => !links.some((x) => x.href === l.href));

  return (
    <header className="sticky top-0 z-40 bg-canvas">
      <div className="gutter flex h-16 items-center justify-between md:grid md:grid-cols-[1fr_auto_1fr]">
        <div className="flex items-center">
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-label="Open menu"
            className="-ml-3 flex size-12 items-center justify-center md:hidden"
          >
            <svg width="22" height="14" viewBox="0 0 22 14" stroke="currentColor" strokeWidth="2" aria-hidden>
              <path d="M0 1h22M0 7h22M0 13h22" />
            </svg>
          </button>
          <Link href="/" aria-label={`${site.name} home`} className="display text-3xl leading-none">{site.name}</Link>
        </div>

        <nav aria-label="Main" className="hidden md:block">
          <ul className="flex gap-8">
            {links.map((l) => (
              <li key={l.href + l.title}>
                <Link
                  href={l.href}
                  aria-current={pathname === l.href ? 'page' : undefined}
                  className="block border-b-2 border-transparent py-2 text-sm font-semibold uppercase hover:border-ink aria-[current=page]:border-ink"
                >
                  {l.title}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <button
          type="button"
          onClick={open}
          aria-label={`Open bag, ${count} ${count === 1 ? 'item' : 'items'}`}
          className="-mr-3 flex h-12 items-center gap-2 px-3 text-sm font-semibold uppercase md:justify-self-end"
        >
          Bag <span className="tabular-nums">({count})</span>
        </button>
      </div>

      <Panel open={menuOpen} onClose={() => setMenuOpen(false)} title="Menu" side="left">
        <nav aria-label="Mobile" className="flex-1 overflow-y-auto px-6 pb-8 pt-4">
          <ul className="space-y-4">
            {links.map((l) => (
              <li key={l.href + l.title}>
                <Link href={l.href} onClick={() => setMenuOpen(false)} className="display block text-4xl">{l.title}</Link>
              </li>
            ))}
          </ul>
          <ul className="mt-12">
            {extra.map((l) => (
              <li key={l.href}>
                <Link href={l.href} onClick={() => setMenuOpen(false)} className="block py-3 text-base">{l.title}</Link>
              </li>
            ))}
          </ul>
        </nav>
      </Panel>
    </header>
  );
}
