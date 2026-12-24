import { useEffect, useState } from 'react';
import { create } from 'zustand';
import { useSyncExternalStore } from 'react';
import { persist } from 'zustand/middleware';
import type { AuthResponse, User } from '@/types';

type AuthState = {
  user: User | null;
  token: string | null;
  setSession: (res: AuthResponse) => void;
  logout: () => void;
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      setSession: (res) => set({ user: res.user, token: res.accessToken }),
      logout: () => set({ user: null, token: null }),
    }),
    { name: 'monge_auth' },
  ),
);

const subscribeToHydration = (onChange: () => void) =>
  useAuthStore.persist?.onFinishHydration(onChange) ?? (() => {});

/** True once the saved session has been loaded from localStorage (client only). */
export function useHydrated() {
  return useSyncExternalStore(
    subscribeToHydration,
    // client: ask the store (true straight away if storage is unavailable)
    () => useAuthStore.persist?.hasHydrated() ?? true,
    // server: never hydrated, so the first client render matches the server HTML
    () => false,
  );
}