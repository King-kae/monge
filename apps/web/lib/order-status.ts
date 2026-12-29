import type { Order, OrderStatus } from '@/types';

export const STATUS_LABEL: Record<OrderStatus, string> = {
  pending: 'Pending', accepted: 'Accepted', preparing: 'Preparing', ready: 'Ready',
  delivered: 'Delivered', rejected: 'Rejected', cancelled: 'Cancelled',
};

export const STATUS_COLOR: Record<OrderStatus, string> = {
  pending: 'bg-amber-100 text-amber-800',
  accepted: 'bg-blue-100 text-blue-800',
  preparing: 'bg-indigo-100 text-indigo-800',
  ready: 'bg-emerald-100 text-emerald-800',
  delivered: 'bg-green-200 text-green-900',
  rejected: 'bg-red-100 text-red-800',
  cancelled: 'bg-neutral-200 text-neutral-700',
};

export const FLOW: OrderStatus[] = ['pending', 'accepted', 'preparing', 'ready', 'delivered'];
export const TERMINAL: OrderStatus[] = ['delivered', 'rejected', 'cancelled'];

export const VENDOR_ACTIONS: Record<
  OrderStatus,
  { label: string; next: OrderStatus; outline?: boolean }[]
> = {
  pending: [
    { label: 'Accept', next: 'accepted' },
    { label: 'Reject', next: 'rejected', outline: true },
  ],
  accepted: [{ label: 'Start preparing', next: 'preparing' }],
  preparing: [{ label: 'Mark ready', next: 'ready' }],
  ready: [{ label: 'Mark delivered', next: 'delivered' }],
  delivered: [], rejected: [], cancelled: [],
};

export const vendorNameOf = (o: Order) =>
  typeof o.vendor === 'string' ? 'Vendor' : o.vendor.businessName;
export const customerOf = (o: Order) =>
  typeof o.customer === 'string' ? { name: 'Customer', phone: undefined } : o.customer;