import type { ReactNode } from 'react';

export function Accordion({ title, open, children }: { title: string; open?: boolean; children: ReactNode }) {
  return (
    <details open={open} className="group border-b border-ink/20">
      <summary className="flex cursor-pointer items-center justify-between gap-4 py-5 font-semibold">
        {title}
        <span className="text-2xl font-normal leading-none transition-transform group-open:rotate-45" aria-hidden>+</span>
      </summary>
      <div className="prose-body max-w-prose pb-6">{children}</div>
    </details>
  );
}
