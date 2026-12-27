import { NextResponse } from 'next/server';
import { canSendEmail, sendEmails } from '@/lib/email';
import { isEmail, tooManyRequests } from '@/lib/request';
import { getVariantStatuses, isDemo } from '@/lib/shopify';
import { hasWaitlistStore, joinWaitlist } from '@/lib/waitlist';

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  if (body?.company) return NextResponse.json({ ok: true });

  const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
  const variantId = body?.variantId;
  if (!isEmail(email)) return NextResponse.json({ message: 'Enter a valid email.' }, { status: 400 });
  if (typeof variantId !== 'string' || !/^(gid:\/\/shopify\/ProductVariant\/\d+|demo:[\w:-]+)$/.test(variantId)) {
    return NextResponse.json({ message: 'Select a size first.' }, { status: 400 });
  }
  if (tooManyRequests(req, 'back-in-stock')) {
    return NextResponse.json({ message: 'Too many requests. Try again in 10 minutes.' }, { status: 429 });
  }

  try {
    const [variant] = await getVariantStatuses([variantId]);
    if (!variant) return NextResponse.json({ message: 'This item no longer exists.' }, { status: 404 });
    if (variant.availableForSale) {
      return NextResponse.json({ message: 'This size is back in stock. Refresh the page to buy it.' }, { status: 409 });
    }

    if (hasWaitlistStore()) {
      await joinWaitlist(variant.id, email);
      return NextResponse.json({ ok: true });
    }
    // Without Redis, the request goes to the store inbox so no address is lost.
    if (canSendEmail() && process.env.CONTACT_EMAIL) {
      const name = [variant.title, ...variant.options].join(' / ');
      await sendEmails([{
        to: process.env.CONTACT_EMAIL,
        replyTo: email,
        subject: `Back-in-stock request: ${name}`,
        text: `${email} wants an email when this is back in stock:\n${name}\n${variant.id}`,
      }]);
      return NextResponse.json({ ok: true });
    }
    if (isDemo) {
      console.info('[back-in-stock] demo mode, not saved:', { email, variantId });
      return NextResponse.json({ ok: true, demo: true });
    }
    console.error('[back-in-stock] Set the KV_REST_API_* variables, or RESEND_API_KEY, EMAIL_FROM and CONTACT_EMAIL.');
    return NextResponse.json({ message: 'Stock alerts are unavailable right now. Try again later.' }, { status: 503 });
  } catch (error) {
    console.error('[back-in-stock]', error);
    return NextResponse.json({ message: 'We could not save your email. Try again in a moment.' }, { status: 502 });
  }
}
