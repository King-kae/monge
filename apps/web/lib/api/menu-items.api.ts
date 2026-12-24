import type { CreateMenuItemInput, MenuGroup, MenuItem, UpdateMenuItemInput } from '@/types';
import { http } from './client';

export const menuItemsApi = {
  listMine: () => http.get<MenuItem[]>('/menu-items/mine'),
  publicMenu: (slug: string) => http.get<MenuGroup[]>(`/vendors/${slug}/menu`),
  create: (input: CreateMenuItemInput) => http.post<MenuItem>('/menu-items', input),
  update: (id: string, input: UpdateMenuItemInput) =>
    http.patch<MenuItem>(`/menu-items/${id}`, input),
  remove: (id: string) => http.delete<{ deleted: boolean }>(`/menu-items/${id}`),
};