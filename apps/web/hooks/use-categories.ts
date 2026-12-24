'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { categoriesApi } from '@/lib/api/categories.api';
import { qk } from '@/lib/query-keys';
import { useAuthStore } from '@/stores/auth.store';

export function useMyCategories() {
  const token = useAuthStore((s) => s.token);
  return useQuery({
    queryKey: qk.categories.mine,
    queryFn: () => categoriesApi.listMine(),
    enabled: !!token,
  });
}

export function useCreateCategory() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: categoriesApi.create,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: qk.categories.mine });
      toast.success('Category added');
    },
    onError: (e: Error) => toast.error(e.message),
  });
}

export function useDeleteCategory() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: categoriesApi.remove,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: qk.categories.mine });
      toast.success('Category removed');
    },
    onError: (e: Error) => toast.error(e.message),
  });
}