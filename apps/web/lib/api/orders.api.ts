import type { CreateOrderInput, Order, OrderStatus } from '@/types';
import { http } from './client';

export const ordersApi = {
  create: (input: CreateOrderInput) => http.post<Order[]>('/orders', input),
  listMine: () => http.get<Order[]>('/orders/mine'),
  getOne: (id: string) => http.get<Order>(`/orders/${id}`),
  cancel: (id: string) => http.patch<Order>(`/orders/${id}/cancel`),
  vendorList: (status?: OrderStatus) => http.get<Order[]>('/vendor/orders', { query: { status } }),
  vendorUpdateStatus: (id: string, status: OrderStatus) =>
    http.patch<Order>(`/vendor/orders/${id}/status`, { status }),
};