'use client';
import Image from 'next/image';
import Link from 'next/link';
import { useCart } from '@/lib/cart-store';
import { formatMoney } from '@/lib/format';
import type { CartLine } from '@/lib/types';
import { Panel } from './Panel';

function Line({ line }: { line: CartLine }) {
  const { setQuantity, close } = useCart.getState();
  const atMax = line.maxQuantity !== null && line.quantity >= line.maxQuantity;
  return (
    <li className="grid grid-cols-[96px_1fr] gap-4 py-4">
      <Link href={`/products/${line.handle}`} onClick={close} className="relative block aspect-[4/5] bg-surface">
        {line.image && <Image src={line.image.url} alt={line.image.altText ?? line.title} fill sizes="96px" className="object-cover" />}
      </Link>
      <div className="flex flex-col">
        <div className="flex justify-between gap-4 text-sm font-semibold">
          <Link href={`/products/${line.handle}`} onClick={close} className="uppercase hover:underline">{line.title}</Link>
          <span className="tabular-nums">{formatMoney(line.total)}</span>
        </div>
        {line.options.length > 0 && <p className="mt-1 text-sm text-muted">{line.options.join(' / ')}</p>}
        <div className="mt-auto flex items-center justify-between pt-2">
          <div className="flex items-center rounded border border-muted">
            <button type="button" aria-label={`Remove one ${line.title}`} onClick={() => setQuantity(line.id, line.quantity - 1)} className="size-10 text-lg">−</button>
            <span className="w-8 text-center text-sm tabular-nums" aria-label={`Quantity ${line.quantity}`}>{line.quantity}</span>
            <button type="button" aria-label={`Add one ${line.title}`} disabled={atMax} onClick={() => setQuantity(line.id, line.quantity + 1)} className="size-10 text-lg disabled:opacity-30">+</button>
          </div>
          <button type="button" aria-label={`Remove ${line.title} from bag`} onClick={() => setQuantity(line.id, 0)} className="link py-2 text-sm">Remove</button>
        </div>
      </div>
    </li>
  );
}

export function CartDrawer() {
  const { cart, isOpen, pending, message, close } = useCart();
  const empty = !cart?.lines.length;

  return (
    <Panel open={isOpen} onClose={close} title={cart?.totalQuantity ? `Bag (${cart.totalQuantity})` : 'Bag'} side="right">
      <p role="status" className={message ? 'mx-6 mt-2 border-l-4 border-ink bg-surface px-4 py-3 text-sm' : 'sr-only'}>{message}</p>
      {empty ? (
        <div className="flex flex-1 flex-col justify-center px-6 pb-16">
          <p className="display text-headline">{pending ? 'Loading' : 'Empty.'}</p>
          {!pending && <Link href="/collections/all" onClick={close} className="btn mt-8 self-start">Shop all</Link>}
        </div>
      ) : (
        <>
          <ul className="flex-1 overflow-y-auto px-6">
            {cart.lines.map((line) => <Line key={line.id} line={line} />)}
          </ul>
          <div className="border-t border-surface px-6 pb-6 pt-4">
            <div className="flex justify-between font-semibold">
              <span>Subtotal</span>
              <span className={`tabular-nums ${pending ? 'opacity-40' : ''}`}>{formatMoney(cart.subtotal)}</span>
            </div>
            <p className="mt-1 text-sm text-muted">Shipping and taxes are calculated at checkout.</p>
            {cart.checkoutUrl ? (
              <a
                href={cart.checkoutUrl}
                aria-disabled={pending > 0}
                onClick={(e) => { if (pending) e.preventDefault(); }}
                className="btn mt-4 w-full aria-disabled:opacity-40"
              >
                Checkout
              </a>
            ) : (
              <>
                <button type="button" disabled className="btn mt-4 w-full">Checkout</button>
                <p className="mt-2 text-sm">Checkout opens once this site is connected to Shopify.</p>
              </>
            )}
          </div>
        </>
      )}
    </Panel>
  );
}
