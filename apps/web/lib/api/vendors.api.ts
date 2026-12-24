import type { CreateVendorInput, Paginated, UpdateVendorInput, Vendor } from '@/types';
import { http } from './client';

export const vendorsApi = {
  list: (params?: { search?: string; page?: number; limit?: number }) =>
    http.get<Paginated<Vendor>>('/vendors', { query: params }),
  getBySlug: (slug: string) => http.get<Vendor>(`/vendors/${slug}`),
  getMine: () => http.get<Vendor>('/vendors/me'),
  create: (input: CreateVendorInput) => http.post<Vendor>('/vendors', input),
  updateMine: (input: UpdateVendorInput) => http.patch<Vendor>('/vendors/me', input),
};