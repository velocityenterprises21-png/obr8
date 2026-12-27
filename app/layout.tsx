import '@fontsource/anton/latin-400.css';
import '@fontsource/anton/latin-ext-400.css';
import '@fontsource-variable/inter';
import './globals.css';
import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { CartDrawer } from '@/components/CartDrawer';
import { Footer } from '@/components/Footer';
import { Header } from '@/components/Header';
import { NavProgress } from '@/components/NavProgress';
import { getNavigation, isDemo } from '@/lib/shopify';
import { site } from '@/lib/site';

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.name} | ${site.slogan}`, template: `%s | ${site.name}` },
  description: site.description,
  openGraph: { siteName: site.name, type: 'website', images: ['/images/hero.jpg'] },
  twitter: { card: 'summary_large_image' },
  ...(isDemo && { robots: { index: false } }),
};

export const viewport: Viewport = { themeColor: '#FFFFFF' };

export default async function RootLayout({ children }: { children: ReactNode }) {
  const links = await getNavigation();
  return (
    <html lang="en">
      <body className="flex min-h-dvh flex-col">
        <a href="#main" className="btn fixed left-4 top-2 z-50 -translate-y-24 focus:translate-y-0">Skip to content</a>
        <NavProgress />
        {isDemo && (
          <p className="gutter bg-surface py-2 text-center text-sm">Sample catalog. Shopify is not connected.</p>
        )}
        <Header links={links} />
        <main id="main" className="flex-1">{children}</main>
        <Footer links={links} />
        <CartDrawer />
      </body>
    </html>
  );
}
