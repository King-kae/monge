import { Suspense } from 'react';
import OrderDetail from '@/components/orders/OrderDetail';

export default function OrderDetailPage() {
  return (
    <Suspense fallback={<p className="p-8">Loading…</p>}>
        <OrderDetail />
    </Suspense>
  );
}