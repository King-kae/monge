'use client';

import Link from 'next/link';
import { useState } from 'react';
import { OrderStatusBadge } from '@/components/OrderStatusBadge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useUpdateOrderStatus, useVendorOrders } from '@/hooks/use-orders';
import { useRequireRole } from '@/hooks/use-require-role';
import { formatDateTime, formatNaira } from '@/lib/format';
import { customerOf, STATUS_LABEL, VENDOR_ACTIONS } from '@/lib/order-status';
import type { OrderStatus } from '@/types';

const FILTERS: (OrderStatus | 'all')[] = [
  'all', 'pending', 'accepted', 'preparing', 'ready', 'delivered', 'rejected', 'cancelled',
];

export default function VendorOrdersPage() {
  const { ready } = useRequireRole('vendor');
  const [filter, setFilter] = useState<OrderStatus | 'all'>('all');
  const { data: orders = [], isLoading } = useVendorOrders(filter === 'all' ? undefined : filter);
  const update = useUpdateOrderStatus();

  if (!ready || isLoading) return <p className="p-8">Loading…</p>;

  return (
    <main className="mx-auto max-w-3xl space-y-6 px-4 py-10">
      <Link href="/vendors/dashboard" className="text-sm text-muted-foreground">← Dashboard</Link>
      <h1 className="text-2xl font-bold">Incoming orders</h1>

      <div className="flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <Button key={f} type="button" size="sm"
            variant={filter === f ? 'default' : 'outline'}
            onClick={() => setFilter(f)}>
            {f === 'all' ? 'All' : STATUS_LABEL[f]}
          </Button>
        ))}
      </div>

      {orders.length === 0 && <p className="text-muted-foreground">No orders here yet.</p>}

      {orders.map((o) => {
        const customer = customerOf(o);
        return (
          <Card key={o._id}>
            <CardContent className="space-y-3 p-4 text-sm">
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-semibold">{customer.name}{customer.phone ? ` · ${customer.phone}` : ''}</p>
                  <p className="text-muted-foreground">{formatDateTime(o.createdAt)}</p>
                </div>
                <OrderStatusBadge status={o.status} />
              </div>
              <div className="space-y-1">
                {o.items.map((i) => (
                  <div key={i.menuItem} className="flex justify-between">
                    <span>{i.quantity} × {i.name}</span>
                    <span>{formatNaira(i.unitPrice * i.quantity)}</span>
                  </div>
                ))}
              </div>
              <p><span className="text-muted-foreground">Deliver to:</span> {o.deliveryAddress}</p>
              {o.note && <p><span className="text-muted-foreground">Note:</span> {o.note}</p>}
              <div className="flex items-center justify-between border-t pt-3">
                <span className="font-bold">{formatNaira(o.total)}</span>
                <div className="flex gap-2">
                  {VENDOR_ACTIONS[o.status].map((a) => (
                    <Button key={a.next} type="button" size="sm"
                      variant={a.outline ? 'outline' : 'default'}
                      disabled={update.isPending}
                      onClick={() => update.mutate({ id: o._id, status: a.next })}>
                      {a.label}
                    </Button>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </main>
  );
}