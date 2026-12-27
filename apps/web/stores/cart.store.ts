import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type CartLine = {
  menuItemId: string;
  vendorId: string;
  vendorSlug: string;
  vendorName: string;
  name: string;
  price: number; // kobo, a snapshot for display only; the server recalculates at checkout
  quantity: number;
};

type CartState = {
  lines: CartLine[];
  add: (line: Omit<CartLine, 'quantity'>) => void;
  setQuantity: (menuItemId: string, quantity: number) => void;
  remove: (menuItemId: string) => void;
  clear: () => void;
};

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      lines: [],
      add: (line) =>
        set((s) => {
          const existing = s.lines.find((l) => l.menuItemId === line.menuItemId);
          return {
            lines: existing
              ? s.lines.map((l) =>
                  l.menuItemId === line.menuItemId ? { ...l, quantity: l.quantity + 1 } : l,
                )
              : [...s.lines, { ...line, quantity: 1 }],
          };
        }),
      setQuantity: (id, quantity) =>
        set((s) => ({
          lines:
            quantity <= 0
              ? s.lines.filter((l) => l.menuItemId !== id)
              : s.lines.map((l) =>
                  l.menuItemId === id ? { ...l, quantity: Math.min(quantity, 50) } : l,
                ),
        })),
      remove: (id) => set((s) => ({ lines: s.lines.filter((l) => l.menuItemId !== id) })),
      clear: () => set({ lines: [] }),
    }),
    { name: 'monge_cart' },
  ),
);

export const selectCount = (s: CartState) => s.lines.reduce((n, l) => n + l.quantity, 0);
export const selectSubtotal = (s: CartState) =>
  s.lines.reduce((sum, l) => sum + l.price * l.quantity, 0);