'use client';
import { useForm } from './useForm';

export function BackInStock({ variantId, label }: { variantId: string; label: string }) {
  const { status, error, demo, onSubmit } = useForm('/api/back-in-stock', { variantId });

  if (status === 'done') {
    return (
      <div role="status" className="bg-surface p-6">
        <p className="font-semibold">You are on the list.</p>
        <p className="mt-1 text-sm">We will email you once when {label} is back.{demo && ' (Sample catalog: nothing was saved.)'}</p>
      </div>
    );
  }
  return (
    <form onSubmit={onSubmit} className="bg-surface p-6">
      <p className="font-semibold">{label} is sold out</p>
      <label htmlFor="bis-email" className="mt-1 block text-sm">Leave your email and we will tell you when it is back.</label>
      <input id="bis-email" name="email" type="email" required autoComplete="email" placeholder="you@email.com" className="field mt-4" aria-describedby={error ? 'bis-error' : undefined} />
      <input name="company" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
      {error && <p id="bis-error" role="alert" className="mt-2 text-sm font-semibold">{error}</p>}
      <button type="submit" disabled={status === 'sending'} className="btn mt-2 w-full">{status === 'sending' ? 'Saving' : 'Email me'}</button>
    </form>
  );
}
