import type { Category, CreateCategoryInput } from '@/types';
import { http } from './client';

export const categoriesApi = {
  listMine: () => http.get<Category[]>('/categories/mine'),
  listByVendor: (slug: string) => http.get<Category[]>(`/vendors/${slug}/categories`),
  create: (input: CreateCategoryInput) => http.post<Category>('/categories', input),
  update: (id: string, input: Partial<CreateCategoryInput>) =>
    http.patch<Category>(`/categories/${id}`, input),
  remove: (id: string) => http.delete<{ deleted: boolean }>(`/categories/${id}`),
};