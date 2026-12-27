'use client';
import { useEffect, useRef, type ReactNode } from 'react';

type Props = {
  open: boolean;
  onClose: () => void;
  title: string;
  side: 'left' | 'right' | 'center';
  children: ReactNode;
};

const SIZE = {
  left: 'h-dvh w-[88vw] max-w-sm',
  right: 'h-dvh w-screen sm:w-[28rem]',
  center: 'max-h-[88dvh] w-[calc(100vw-32px)] md:w-[48rem]',
};

/** Native <dialog>, so focus trapping, Escape and the inert page come from the browser. */
export function Panel({ open, onClose, title, side, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open) {
      dialog.classList.remove('is-closing');
      if (!dialog.open) dialog.showModal();
      return;
    }
    if (!dialog.open) return;
    dialog.classList.add('is-closing');
    const timer = setTimeout(() => {
      dialog.classList.remove('is-closing');
      dialog.close();
    }, 200);
    return () => clearTimeout(timer);
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={(e) => { e.preventDefault(); onClose(); }}
      onClose={() => { if (open) onClose(); }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
      className={`panel panel-${side} ${SIZE[side]} overflow-hidden bg-canvas`}
    >
      <div className={`flex flex-col ${side === 'center' ? 'max-h-[88dvh]' : 'h-full'}`}>
        <div className="flex h-16 shrink-0 items-center justify-between pl-6 pr-2">
          <h2 className="display text-2xl">{title}</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="flex size-12 items-center justify-center">
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
              <path d="M3 3l14 14M17 3L3 17" />
            </svg>
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
