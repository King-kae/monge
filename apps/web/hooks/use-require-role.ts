'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { useAuthStore, useHydrated } from '@/stores/auth.store';
import type { Role } from '@/types';

export function useRequireRole(role: Role) {
  const router = useRouter();
  const hydrated = useHydrated();
  const user = useAuthStore((s) => s.user);

  useEffect(() => {
    if (hydrated && user?.role !== role) router.replace('/login');
  }, [hydrated, user, role, router]);

  return { ready: hydrated && user?.role === role, user };
}