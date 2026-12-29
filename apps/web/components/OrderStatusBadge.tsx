import { Badge } from '@/components/ui/badge';
import { STATUS_COLOR, STATUS_LABEL } from '@/lib/order-status';
import type { OrderStatus } from '@/types';

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return (
    <Badge variant="secondary" className={STATUS_COLOR[status]}>
      {STATUS_LABEL[status]}
    </Badge>
  );
}