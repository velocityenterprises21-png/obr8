'use client';
import { useForm } from './useForm';

export function ContactForm() {
  const { status, error, demo, onSubmit } = useForm('/api/contact');

  if (status === 'done') {
    return (
      <div role="status">
        <h2 className="display text-title">Message sent</h2>
        <p className="mt-4">We reply to the email address you gave us.{demo && ' (Sample catalog: nothing was sent.)'}</p>
      </div>
    );
  }
  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <label className="block text-sm font-semibold">Name
        <input name="name" required maxLength={100} autoComplete="name" className="field mt-2 font-normal" />
      </label>
      <label className="block text-sm font-semibold">Email
        <input name="email" type="email" required autoComplete="email" className="field mt-2 font-normal" />
      </label>
      <label className="block text-sm font-semibold">Order number (optional)
        <input name="order" maxLength={40} className="field mt-2 font-normal" />
      </label>
      <label className="block text-sm font-semibold">Message
        <textarea name="message" required maxLength={5000} rows={6} className="field mt-2 font-normal" />
      </label>
      <input name="company" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
      {error && <p role="alert" className="border-l-4 border-ink bg-surface px-4 py-3 text-sm font-semibold">{error}</p>}
      <button type="submit" disabled={status === 'sending'} className="btn w-full sm:w-auto">{status === 'sending' ? 'Sending' : 'Send message'}</button>
    </form>
  );
}
