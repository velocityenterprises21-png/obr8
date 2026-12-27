'use client';
import { create } from 'zustand';
import type { Cart } from './types';

type CartState = {
  cart: Cart | null;
  isOpen: boolean;
  pending: number;
  message: string | null;
  open: () => void;
  close: () => void;
  load: () => Promise<void>;
  add: (variantId: string) => Promise<void>;
  setQuantity: (lineId: string, quantity: number) => Promise<void>;
};

const FAILED = 'Something went wrong. Check your connection and try again.';

// Requests run one at a time, so fast clicks reach Shopify in order.
let queue: Promise<unknown> = Promise.resolve();

export const useCart = create<CartState>((set, get) => {
  const send = (body?: object) => {
    set((s) => ({ pending: s.pending + 1, message: null }));
    const run = async () => {
      let cart: Cart | null | undefined;
      let message: string | null = null;
      try {
        const res = await fetch('/api/cart', {
          cache: 'no-store',
          ...(body && {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body),
          }),
        });
        const data = await res.json();
        message = data.message ?? null;
        cart = data.cart; // undefined when the request failed
      } catch {
        message = body ? FAILED : null;
      }
      set((s) => {
        const pending = s.pending - 1;
        // While more changes are queued, keep the optimistic numbers on screen.
        return { pending, message, cart: cart !== undefined && pending === 0 ? cart : s.cart };
      });
      return cart !== undefined;
    };
    const result = queue.then(run);
    queue = result;
    return result;
  };

  return {
    cart: null,
    isOpen: false,
    pending: 0,
    message: null,
    open: () => set({ isOpen: true }),
    close: () => set({ isOpen: false, message: null }),
    load: async () => { await send(); },
    add: async (variantId) => {
      await send({ action: 'add', variantId });
      set({ isOpen: true });
    },
    setQuantity: async (lineId, quantity) => {
      const { cart } = get();
      if (cart) {
        const lines = cart.lines
          .map((l) => (l.id === lineId ? { ...l, quantity } : l))
          .filter((l) => l.quantity > 0);
        set({ cart: { ...cart, lines, totalQuantity: lines.reduce((n, l) => n + l.quantity, 0) } });
      }
      const ok = await send({ action: 'update', lineId, quantity });
      if (!ok) {
        const { message } = get();
        await send(); // undo the optimistic change with the real cart
        set({ message });
      }
    },
  };
});
