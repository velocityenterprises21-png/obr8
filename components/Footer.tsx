import Link from 'next/link';
import { site } from '@/lib/site';
import type { NavLink } from '@/lib/types';

const help = [
  { title: 'Shipping', href: '/faq#shipping' },
  { title: 'Returns', href: '/faq#returns' },
  { title: 'Sizing', href: '/faq#sizing' },
  { title: 'Order tracking', href: '/faq#tracking' },
];
const company = [{ title: 'About', href: '/about' }, { title: 'Contact', href: '/contact' }];

export function Footer({ links }: { links: NavLink[] }) {
  return (
    <footer className="on-dark gutter bg-ink pb-8 pt-16 text-canvas">
      <div className="grid grid-cols-2 gap-8 md:grid-cols-[2fr_1fr_1fr_1fr]">
        <p className="display col-span-2 text-title md:col-span-1">{site.slogan}</p>
        {[{ title: 'Shop', links }, { title: 'Help', links: help }, { title: site.name, links: company }].map((group) => (
          <nav key={group.title} aria-label={group.title}>
            <h2 className="text-sm font-semibold uppercase">{group.title}</h2>
            <ul className="mt-2">
              {group.links.map((l) => (
                <li key={l.href + l.title}>
                  <Link href={l.href} className="inline-block py-2 text-sm hover:underline">{l.title}</Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <p className="mt-16 text-sm">© {new Date().getFullYear()} {site.name}</p>
    </footer>
  );
}
