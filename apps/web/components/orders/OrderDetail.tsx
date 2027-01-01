'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { OrderStatusBadge } from '@/components/OrderStatusBadge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useCancelOrder, useOrder } from '@/hooks/use-orders';
import { useRequireRole } from '@/hooks/use-require-role';
import { formatDateTime, formatNaira } from '@/lib/format';
import { FLOW, STATUS_LABEL, vendorNameOf } from '@/lib/order-status';

export default function OrderDetailPage() {
  const { ready } = useRequireRole('customer');
  const { id } = useParams<{ id: string }>();
  const { data: order, isLoading, error } = useOrder(id);
  const cancel = useCancelOrder();

  if (!ready || isLoading) return <p className="p-8">Loading…</p>;
  if (error || !order) return <p className="p-8 text-red-600">{error?.message ?? 'Order not found'}</p>;

  const step = FLOW.indexOf(order.status);

  return (
    <main className="mx-auto max-w-2xl space-y-6 px-4 py-10">
      <Link href="/orders" className="text-sm text-muted-foreground">← My orders</Link>

      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">{vendorNameOf(order)}</h1>
          <p className="text-sm text-muted-foreground">Placed {formatDateTime(order.createdAt)}</p>
        </div>
        <OrderStatusBadge status={order.status} />
      </header>

      {step >= 0 && (
        <ol className="flex justify-between rounded-xl border bg-white p-4 text-xs">
          {FLOW.map((s, i) => (
            <li key={s} className={i <= step ? 'font-semibold text-orange-600' : 'text-muted-foreground'}>
              {i <= step ? '●' : '○'} {STATUS_LABEL[s]}
            </li>
          ))}
        </ol>
      )}

      <Card>
        <CardHeader><CardTitle className="text-lg">Items</CardTitle></CardHeader>
        <CardContent className="space-y-2 text-sm">
          {order.items.map((i) => (
            <div key={i.menuItem} className="flex justify-between">
              <span>{i.quantity} × {i.name}</span>
              <span>{formatNaira(i.unitPrice * i.quantity)}</span>
            </div>
          ))}
          <div className="space-y-1 border-t pt-3">
            <div className="flex justify-between"><span>Subtotal</span><span>{formatNaira(order.subtotal)}</span></div>
            <div className="flex justify-between"><span>Delivery</span><span>{formatNaira(order.deliveryFee)}</span></div>
            <div className="flex justify-between font-bold"><span>Total</span><span>{formatNaira(order.total)}</span></div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="space-y-1 p-4 text-sm">
          <p><span className="text-muted-foreground">Deliver to:</span> {order.deliveryAddress}</p>
          {order.note && <p><span className="text-muted-foreground">Note:</span> {order.note}</p>}
          <p><span className="text-muted-foreground">Payment:</span> {order.payment.status}</p>
        </CardContent>
      </Card>

      <section className="space-y-1 text-sm">
        <h2 className="font-semibold">History</h2>
        {order.statusHistory.map((h, i) => (
          <p key={i} className="text-muted-foreground">
            {STATUS_LABEL[h.status]} · {formatDateTime(h.at)}
          </p>
        ))}
      </section>

      {order.status === 'pending' && (
        <Button
          type="button"
          variant="outline"
          disabled={cancel.isPending}
          onClick={() => confirm('Cancel this order?') && cancel.mutate(order._id)}
        >
          Cancel order
        </Button>
      )}
    </main>
  );
}