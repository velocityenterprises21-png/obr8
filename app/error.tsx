'use client';
import { useEffect } from 'react';

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => { console.error(error); }, [error]);
  return (
    <div className="gutter py-24 md:py-32">
      <h1 className="display text-headline">We could not load this page</h1>
      <p className="mt-4 text-lg">The store did not respond. Your bag is safe.</p>
      <button type="button" onClick={reset} className="btn mt-8">Try again</button>
    </div>
  );
}
