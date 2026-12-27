import { NextResponse } from 'next/server';
import { canSendEmail, sendEmails } from '@/lib/email';
import { isEmail, tooManyRequests } from '@/lib/request';
import { isDemo } from '@/lib/shopify';
import { site } from '@/lib/site';

const text = (value: unknown, max: number) => (typeof value === 'string' ? value.trim().slice(0, max) : '');

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  // Hidden field that only bots fill in. Answer as if it worked.
  if (body?.company) return NextResponse.json({ ok: true });

  const name = text(body?.name, 100).replace(/[\r\n]+/g, ' ');
  const order = text(body?.order, 40).replace(/[\r\n]+/g, ' ');
  const message = text(body?.message, 5000);
  const email = text(body?.email, 254);
  if (!name || !message || !isEmail(email)) {
    return NextResponse.json({ message: 'Enter your name, a valid email and a message.' }, { status: 400 });
  }
  if (tooManyRequests(req, 'contact')) {
    return NextResponse.json({ message: 'Too many messages. Try again in 10 minutes.' }, { status: 429 });
  }

  const to = process.env.CONTACT_EMAIL;
  if (!canSendEmail() || !to) {
    if (isDemo) {
      console.info('[contact] demo mode, message not sent:', { name, email, order, message });
      return NextResponse.json({ ok: true, demo: true });
    }
    console.error('[contact] Set RESEND_API_KEY, EMAIL_FROM and CONTACT_EMAIL.');
    return NextResponse.json({ message: 'Messages are unavailable right now. Try again later.' }, { status: 503 });
  }

  try {
    await sendEmails([{
      to,
      replyTo: email,
      subject: `${site.name} contact: ${name}${order ? ` (order ${order})` : ''}`,
      text: `Name: ${name}\nEmail: ${email}\nOrder: ${order || 'not given'}\n\n${message}`,
    }]);
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('[contact]', error);
    return NextResponse.json({ message: 'Your message was not sent. Try again in a moment.' }, { status: 502 });
  }
}
