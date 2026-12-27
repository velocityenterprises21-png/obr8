import 'server-only';
import { canSendEmail, sendEmails } from './email';
import { getVariantStatuses, type VariantStatus } from './shopify';
import { site } from './site';

// Redis layout: "bis:variants" is the set of variant ids someone waits for,
// and "bis:<variant id>" is the set of emails waiting for that variant.
const VARIANTS = 'bis:variants';
const listKey = (variantId: string) => `bis:${variantId}`;

export const hasWaitlistStore = () => Boolean(process.env.KV_REST_API_URL && process.env.KV_REST_API_TOKEN);

async function redis<T>(...command: string[]): Promise<T> {
  const res = await fetch(process.env.KV_REST_API_URL!, {
    method: 'POST',
    headers: { Authorization: `Bearer ${process.env.KV_REST_API_TOKEN}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(command),
    signal: AbortSignal.timeout(5_000),
    cache: 'no-store',
  });
  const json = (await res.json()) as { result?: T; error?: string };
  if (!res.ok || json.error) throw new Error(`Redis: ${json.error ?? res.status}`);
  return json.result as T;
}

export async function joinWaitlist(variantId: string, email: string): Promise<void> {
  await redis('SADD', listKey(variantId), email);
  await redis('SADD', VARIANTS, variantId);
}

function restockEmail(to: string, v: VariantStatus) {
  const name = [v.title, ...v.options].join(' / ');
  return {
    to,
    subject: `Back in stock: ${v.title}`,
    text: `${name} is back in stock.\n\nShop it: ${site.url}/products/${v.handle}\n\nYou asked for this email on ${site.name}. It is the only one we send for this item.`,
  };
}

/** Emails everyone waiting for a variant that can be bought again. Runs after each stock webhook. */
export async function notifyRestocked(): Promise<number> {
  if (!hasWaitlistStore() || !canSendEmail()) return 0;
  const waiting = await redis<string[]>('SMEMBERS', VARIANTS);
  if (!waiting.length) return 0;

  let sent = 0;
  for (const variant of (await getVariantStatuses(waiting)).filter((v) => v.availableForSale)) {
    for (;;) {
      // SPOP takes the addresses out atomically, so two webhooks arriving
      // together can never email the same person twice.
      const emails = await redis<string[]>('SPOP', listKey(variant.id), '100');
      if (!emails.length) break;
      try {
        await sendEmails(emails.map((to) => restockEmail(to, variant)));
        sent += emails.length;
      } catch (error) {
        await redis('SADD', listKey(variant.id), ...emails);
        throw error;
      }
    }
    await redis('SREM', VARIANTS, variant.id);
  }
  return sent;
}
