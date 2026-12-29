'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { ordersApi } from '@/lib/api';
import { qk } from '@/lib/query-keys';
import { TERMINAL } from '@/lib/order-status';
import { useAuthStore } from '@/stores/auth.store';
import type { OrderStatus } from '@/types';

export function useMyOrders() {
  const token = useAuthStore((s) => s.token);
  return useQuery({
    queryKey: qk.orders.mine,
    queryFn: () => ordersApi.listMine(),
    enabled: !!token,
    refetchInterval: 15_000,
  });
}

export function useOrder(id: string) {
  const token = useAuthStore((s) => s.token);
  return useQuery({
    queryKey: qk.orders.one(id),
    queryFn: () => ordersApi.getOne(id),
    enabled: !!token && !!id,
    // poll until the order reaches a final state
    refetchInterval: (query) => {
      const status = query.state.data?.status;
      return status && TERMINAL.includes(status) ? false : 10_000;
    },
  });
}

export function useCreateOrder() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ordersApi.create,
    onSuccess: () => qc.invalidateQueries({ queryKey: qk.orders.all }),
    onError: (e: Error) => toast.error(e.message),
  });
}

export function useCancelOrder() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ordersApi.cancel,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: qk.orders.all });
      toast.success('Order cancelled');
    },
    onError: (e: Error) => toast.error(e.message),
  });
}

export function useVendorOrders(status?: OrderStatus) {
  const token = useAuthStore((s) => s.token);
  return useQuery({
    queryKey: qk.orders.vendor(status),
    queryFn: () => ordersApi.vendorList(status),
    enabled: !!token,
    refetchInterval: 10_000,
  });
}

export function useUpdateOrderStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: OrderStatus }) =>
      ordersApi.vendorUpdateStatus(id, status),
    onSuccess: () => qc.invalidateQueries({ queryKey: qk.orders.all }),
    onError: (e: Error) => toast.error(e.message),
  });
}