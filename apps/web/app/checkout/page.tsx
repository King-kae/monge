'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Button, buttonVariants } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useCreateOrder } from '@/hooks/use-orders';
import { DELIVERY_FEE } from '@/lib/constants';
import { formatNaira } from '@/lib/format';
import { useAuthStore, useHydrated } from '@/stores/auth.store';
import { selectSubtotal, useCartStore, type CartLine } from '@/stores/cart.store';

export default function CheckoutPage() {
  const router = useRouter();
  const hydrated = useHydrated();
  const user = useAuthStore((s) => s.user);
  const lines = useCartStore((s) => s.lines);
  const subtotal = useCartStore(selectSubtotal);
  const clear = useCartStore((s) => s.clear);
  const create = useCreateOrder();
  const [address, setAddress] = useState('');
  const [note, setNote] = useState('');

  if (!hydrated) return <p className="p-8">Loading…</p>;

  if (!user) {
    return (
      <main className="mx-auto max-w-md space-y-4 px-4 py-16 text-center">
        <h1 className="text-xl font-semibold">Sign in to place your order</h1>
        <div className="flex justify-center gap-3">
          <Link href="/login" className={buttonVariants()}>Sign in</Link>
          <Link href="/register" className={buttonVariants({ variant: 'outline' })}>Create account</Link>
        </div>
      </main>
    );
  }
  if (user.role !== 'customer') {
    return (
      <main className="mx-auto max-w-md px-4 py-16 text-center">
        <p>Only customer accounts can place orders. Log in with a customer account.</p>
      </main>
    );
  }
  if (lines.length === 0) {
    return (
      <main className="mx-auto max-w-md space-y-4 px-4 py-16 text-center">
        <p>Your cart is empty.</p>
        <Link href="/" className={buttonVariants()}>Browse vendors</Link>
      </main>
    );
  }

  const groups = lines.reduce<Record<string, CartLine[]>>((acc, l) => {
    (acc[l.vendorId] ??= []).push(l);
    return acc;
  }, {});
  const vendorCount = Object.keys(groups).length;
  const total = subtotal + vendorCount * DELIVERY_FEE;

  function placeOrder(e: React.FormEvent) {
    e.preventDefault();
    create.mutate(
      {
        items: lines.map((l) => ({ menuItemId: l.menuItemId, quantity: l.quantity })),
        deliveryAddress: address.trim(),
        note: note.trim() || undefined,
      },
      {
        onSuccess: (orders) => {
          clear();
          router.push(orders.length === 1 ? `/orders/${orders[0]._id}` : '/orders');
        },
      },
    );
  }

  return (
    <main className="mx-auto grid max-w-4xl gap-6 px-4 py-10 md:grid-cols-5">
      <form onSubmit={placeOrder} className="space-y-4 md:col-span-3">
        <h1 className="text-2xl font-bold">Checkout</h1>
        <div className="space-y-2">
          <Label htmlFor="address">Delivery address</Label>
          <Input id="address" required minLength={5} placeholder="House number, street, area, city"
            value={address} onChange={(e) => setAddress(e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="note">Note for the vendor (optional)</Label>
          <Textarea id="note" rows={3} maxLength={300} value={note}
            onChange={(e) => setNote(e.target.value)} />
        </div>
        <p className="rounded-lg bg-neutral-100 p-3 text-sm text-muted-foreground">
          Payment: pay on delivery for now. Online payment is coming soon.
        </p>
        <Button type="submit" size="lg" className="w-full" disabled={create.isPending}>
          {create.isPending ? 'Placing order…' : `Place order · ${formatNaira(total)}`}
        </Button>
      </form>

      <Card className="h-fit md:col-span-2">
        <CardHeader>
          <CardTitle className="text-lg">Order summary</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 text-sm">
          {Object.entries(groups).map(([vendorId, vl]) => (
            <div key={vendorId} className="space-y-1">
              <p className="font-semibold">{vl[0].vendorName}</p>
              {vl.map((l) => (
                <div key={l.menuItemId} className="flex justify-between">
                  <span>{l.quantity} × {l.name}</span>
                  <span>{formatNaira(l.price * l.quantity)}</span>
                </div>
              ))}
            </div>
          ))}
          <div className="space-y-1 border-t pt-3">
            <div className="flex justify-between"><span>Subtotal</span><span>{formatNaira(subtotal)}</span></div>
            <div className="flex justify-between">
              <span>Delivery ({vendorCount} {vendorCount === 1 ? 'vendor' : 'vendors'})</span>
              <span>{formatNaira(vendorCount * DELIVERY_FEE)}</span>
            </div>
            <div className="flex justify-between text-base font-bold">
              <span>Total</span><span>{formatNaira(total)}</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </main>
  );
}