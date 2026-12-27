import { createHmac, timingSafeEqual } from 'node:crypto';
import { waitUntil } from '@vercel/functions';
import { revalidateTag } from 'next/cache';
import { NextResponse } from 'next/server';
import { TAGS } from '@/lib/shopify';
import { notifyRestocked } from '@/lib/waitlist';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 60;

function isFromShopify(body: string, signature: string | null, secret: string): boolean {
  if (!signature) return false;
  const expected = createHmac('sha256', secret).update(body, 'utf8').digest();
  const received = Buffer.from(signature, 'base64');
  return received.length === expected.length && timingSafeEqual(received, expected);
}

export async function POST(req: Request) {
  const secret = process.env.SHOPIFY_WEBHOOK_SECRET?.trim();
  if (!secret) {
    console.error('[webhook] SHOPIFY_WEBHOOK_SECRET is not set.');
    return NextResponse.json({ message: 'Webhook secret is not configured.' }, { status: 500 });
  }
  const body = await req.text();
  if (!isFromShopify(body, req.headers.get('x-shopify-hmac-sha256'), secret)) {
    return NextResponse.json({ message: 'Invalid signature.' }, { status: 401 });
  }

  const topic = req.headers.get('x-shopify-topic') ?? '';
  if (topic.startsWith('collections/')) {
    revalidateTag(TAGS.collections);
  } else if (/^(products|inventory_levels|inventory_items)\//.test(topic)) {
    // Inventory events carry no product id, so all product data is refreshed.
    revalidateTag(TAGS.products);
    // Shopify allows about 5 seconds. Reply now and send restock emails after.
    waitUntil(
      notifyRestocked()
        .then((n) => { if (n) console.info(`[webhook] Sent ${n} back-in-stock emails.`); })
        .catch((error) => console.error('[webhook] Back-in-stock emails failed:', error)),
    );
  }
  return NextResponse.json({ ok: true });
}
