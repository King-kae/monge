'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { menuItemsApi } from '@/lib/api';
import { qk } from '@/lib/query-keys';
import { useAuthStore } from '@/stores/auth.store';
import type { UpdateMenuItemInput } from '@/types';

export function useMyMenuItems() {
  const token = useAuthStore((s) => s.token);
  return useQuery({
    queryKey: qk.menu.mine,
    queryFn: () => menuItemsApi.listMine(),
    enabled: !!token,
  });
}

export function usePublicMenu(slug: string) {
  return useQuery({
    queryKey: qk.menu.public(slug),
    queryFn: () => menuItemsApi.publicMenu(slug),
  });
}

export function useCreateMenuItem() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: menuItemsApi.create,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: qk.menu.all });
      toast.success('Item added');
    },
    onError: (e: Error) => toast.error(e.message),
  });
}

export function useUpdateMenuItem() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateMenuItemInput }) =>
      menuItemsApi.update(id, input),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: qk.menu.all });
      toast.success('Item updated');
    },
    onError: (e: Error) => toast.error(e.message),
  });
}

export function useDeleteMenuItem() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: menuItemsApi.remove,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: qk.menu.all });
      toast.success('Item deleted');
    },
    onError: (e: Error) => toast.error(e.message),
  });
}