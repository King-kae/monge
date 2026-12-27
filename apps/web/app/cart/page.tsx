'use client';

import { Minus, Plus, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { Button, buttonVariants } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatNaira } from '@/lib/format';
import { useHydrated } from '@/stores/auth.store';
import { selectSubtotal, useCartStore, type CartLine } from '@/stores/cart.store';

export default function CartPage() {
  const hydrated = useHydrated();
  const lines = useCartStore((s) => s.lines);
  const subtotal = useCartStore(selectSubtotal);
  const setQuantity = useCartStore((s) => s.setQuantity);
  const remove = useCartStore((s) => s.remove);

  if (!hydrated) return <p className="p-8">Loading…</p>;

  if (lines.length === 0) {
    return (
      <main className="mx-auto max-w-xl space-y-4 px-4 py-16 text-center">
        <p className="text-5xl">🛒</p>
        <h1 className="text-xl font-semibold">Your cart is empty</h1>
        <Link href="/" className={buttonVariants()}>Browse vendors</Link>
      </main>
    );
  }

  // one order is created per vendor at checkout, so group the cart the same way
  const groups = lines.reduce<Record<string, CartLine[]>>((acc, l) => {
    (acc[l.vendorId] ??= []).push(l);
    return acc;
  }, {});

  return (
    <main className="mx-auto max-w-3xl space-y-6 px-4 py-10">
      <h1 className="text-2xl font-bold">Your cart</h1>

      {Object.entries(groups).map(([vendorId, vendorLines]) => (
        <Card key={vendorId}>
          <CardHeader>
            <CardTitle className="text-lg">
              <Link href={`/vendors/${vendorLines[0].vendorSlug}`}>{vendorLines[0].vendorName}</Link>
            </CardTitle>
          </CardHeader>
          <CardContent className="divide-y">
            {vendorLines.map((l) => (
              <div key={l.menuItemId} className="flex items-center justify-between gap-4 py-3">
                <div>
                  <p className="font-medium">{l.name}</p>
                  <p className="text-sm text-muted-foreground">{formatNaira(l.price)}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Button type="button" variant="outline" size="icon" aria-label="Decrease"
                    onClick={() => setQuantity(l.menuItemId, l.quantity - 1)}>
                    <Minus className="size-4" />
                  </Button>
                  <span className="w-6 text-center text-sm">{l.quantity}</span>
                  <Button type="button" variant="outline" size="icon" aria-label="Increase"
                    onClick={() => setQuantity(l.menuItemId, l.quantity + 1)}>
                    <Plus className="size-4" />
                  </Button>
                  <span className="w-24 text-right text-sm font-semibold">
                    {formatNaira(l.price * l.quantity)}
                  </span>
                  <Button type="button" variant="ghost" size="icon" aria-label="Remove"
                    onClick={() => remove(l.menuItemId)}>
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      ))}

      <div className="flex items-center justify-between rounded-xl border bg-white p-4">
        <div>
          <p className="text-sm text-muted-foreground">Subtotal</p>
          <p className="text-xl font-bold">{formatNaira(subtotal)}</p>
        </div>
        <Link href="/checkout" className={buttonVariants({ size: 'lg' })}>Checkout</Link>
      </div>
    </main>
  );
}