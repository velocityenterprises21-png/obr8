'use client';
import { useState, type FormEvent } from 'react';

type State = { status: 'idle' | 'sending' | 'done'; error: string | null; demo: boolean };

/** Posts a form as JSON and tracks its state. */
export function useForm(url: string, extra?: Record<string, string>) {
  const [state, setState] = useState<State>({ status: 'idle', error: null, demo: false });

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const body = { ...Object.fromEntries(new FormData(e.currentTarget)), ...extra };
    setState({ status: 'sending', error: null, demo: false });
    try {
      const res = await fetch(url, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
      });
      const data = await res.json();
      setState(res.ok
        ? { status: 'done', error: null, demo: Boolean(data.demo) }
        : { status: 'idle', error: data.message, demo: false });
    } catch {
      setState({ status: 'idle', error: 'No connection. Check your internet and try again.', demo: false });
    }
  }
  return { ...state, onSubmit };
}
