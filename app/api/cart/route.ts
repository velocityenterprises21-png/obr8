import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { addToCart, getCart, updateCartLine } from '@/lib/shopify';
import { clientIp } from '@/lib/request';
import type { Cart } from '@/lib/types';

export const dynamic = 'force-dynamic';

const COOKIE = 'obr8_cart';

function reply(cart: Cart | null, message: string | null = null) {
  const res = NextResponse.json({ cart, message });
  if (cart) {
    res.cookies.set(COOKIE, cart.id, {
      httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/', maxAge: 60 * 60 * 24 * 10,
    });
  } else {
    res.cookies.delete(COOKIE);
  }
  return res;
}

function fail(error: unknown) {
  console.error('[cart]', error);
  return NextResponse.json({ message: 'We could not update your bag. Try again in a moment.' }, { status: 502 });
}

export async function GET(req: Request) {
  const cartId = (await cookies()).get(COOKIE)?.value;
  if (!cartId) return NextResponse.json({ cart: null, message: null });
  try {
    return reply(await getCart(cartId, clientIp(req)));
  } catch (error) {
    return fail(error);
  }
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const cartId = (await cookies()).get(COOKIE)?.value ?? null;
  const ip = clientIp(req);
  try {
    if (body?.action === 'add' && typeof body.variantId === 'string') {
      const { cart, message } = await addToCart(cartId, body.variantId, 1, ip);
      return cart ? reply(cart, message) : NextResponse.json({ message: message ?? 'This item could not be added.' }, { status: 422 });
    }
    const { lineId, quantity } = body ?? {};
    if (body?.action === 'update' && cartId && typeof lineId === 'string' && Number.isInteger(quantity) && quantity >= 0 && quantity <= 999) {
      const { cart, message } = await updateCartLine(cartId, lineId, quantity, ip);
      return reply(cart ?? (await getCart(cartId, ip)), message);
    }
    return NextResponse.json({ message: 'Invalid request.' }, { status: 400 });
  } catch (error) {
    return fail(error);
  }
}
