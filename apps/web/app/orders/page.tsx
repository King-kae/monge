'use client';

import Link from 'next/link';
import { OrderStatusBadge } from '@/components/OrderStatusBadge';
import { Card, CardContent } from '@/components/ui/card';
import { useMyOrders } from '@/hooks/use-orders';
import { useRequireRole } from '@/hooks/use-require-role';
import { formatDateTime, formatNaira } from '@/lib/format';
import { vendorNameOf } from '@/lib/order-status';

export default function MyOrdersPage() {
  const { ready } = useRequireRole('customer');
  const { data: orders = [], isLoading } = useMyOrders();

  if (!ready || isLoading) return <p className="p-8">Loading…</p>;

  return (
    <main className="mx-auto max-w-3xl space-y-4 px-4 py-10">
      <h1 className="text-2xl font-bold">My orders</h1>
      {orders.length === 0 && <p className="text-muted-foreground">No orders yet.</p>}
      {orders.map((o) => (
        <Link key={o._id} href={`/orders/${o._id}`}>
          <Card className="mb-3 transition hover:shadow-md">
            <CardContent className="flex items-center justify-between gap-4 p-4">
              <div>
                <p className="font-semibold">{vendorNameOf(o)}</p>
                <p className="text-sm text-muted-foreground">
                  {formatDateTime(o.createdAt)} · {o.items.reduce((n, i) => n + i.quantity, 0)} items
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span className="font-semibold">{formatNaira(o.total)}</span>
                <OrderStatusBadge status={o.status} />
              </div>
            </CardContent>
          </Card>
        </Link>
      ))}
    </main>
  );
}