import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="gutter py-24 md:py-32">
      <h1 className="display text-hero">404</h1>
      <p className="mt-4 text-lg">This page does not exist, or the product is gone.</p>
      <Link href="/collections/all" className="btn mt-8">Shop all</Link>
    </div>
  );
}
