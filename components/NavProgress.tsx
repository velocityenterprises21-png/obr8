'use client';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';

/**
 * Loading bar for page changes that are not instant. Used instead of
 * loading.tsx, which would make missing products answer 200 instead of 404.
 */
export function NavProgress() {
  const pathname = usePathname();
  const [loading, setLoading] = useState(false);

  useEffect(() => { setLoading(false); }, [pathname]);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const onClick = (e: MouseEvent) => {
      const link = (e.target as Element).closest?.('a');
      if (!link || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || link.target) return;
      if (link.origin !== window.location.origin || link.pathname === window.location.pathname) return;
      setLoading(true);
      clearTimeout(timer);
      timer = setTimeout(() => setLoading(false), 12_000);
    };
    document.addEventListener('click', onClick);
    return () => { document.removeEventListener('click', onClick); clearTimeout(timer); };
  }, []);

  return (
    <div role="status" className="pointer-events-none fixed inset-x-0 top-0 z-50 h-1">
      {loading && <><span className="sr-only">Loading page</span><div className="nav-progress h-full origin-left bg-ink" /></>}
    </div>
  );
}
