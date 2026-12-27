'use client';

import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { vendorsApi } from '@/lib/api/vendors.api';
import { qk } from '@/lib/query-keys';
import { useAuthStore } from '@/stores/auth.store';

export function useMyVendor() {
  const token = useAuthStore((s) => s.token);
  return useQuery({
    queryKey: qk.vendors.mine,
    queryFn: () => vendorsApi.getMine(),
    enabled: !!token,
    // a 404 just means "no business yet", so don't retry it
    // retry: (count, err) => !(err instanceof ApiError && err.status === 404) && count < 2,
  });
}

export function useCreateVendor() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: vendorsApi.create,
    onSuccess: (vendor) => qc.setQueryData(qk.vendors.mine, vendor),
  });
}

export function useUpdateVendor() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: vendorsApi.updateMine,
    onSuccess: (vendor) => qc.setQueryData(qk.vendors.mine, vendor),
  });
}

export function useVendors(params?: { search?: string; page?: number }) {
  return useQuery({
    queryKey: qk.vendors.list(params),
    queryFn: () => vendorsApi.list(params),
    placeholderData: keepPreviousData,
  });
}

export function useVendorBySlug(slug: string) {
  return useQuery({ queryKey: qk.vendors.bySlug(slug), queryFn: () => vendorsApi.getBySlug(slug) });
}