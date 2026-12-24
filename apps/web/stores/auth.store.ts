import { useEffect, useState } from 'react';
import { create } from 'zustand';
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

/** True once the saved session has been loaded from localStorage (client only). */
export function useHydrated() {
  const [hydrated, setHydrated] = useState(() => useAuthStore.persist.hasHydrated());
  useEffect(() => {
    return useAuthStore.persist.onFinishHydration(() => setHydrated(true));
  }, []);
  return hydrated;
}