'use client';

import { ShoppingCart } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Button, buttonVariants } from '@/components/ui/button';
import { useLogout } from '@/hooks/use-auth';
import { useAuthStore, useHydrated } from '@/stores/auth.store';
import { selectCount, useCartStore } from '@/stores/cart.store';

export function Navbar() {
  const router = useRouter();
  const hydrated = useHydrated(); // both stores load from localStorage at the same time
  const user = useAuthStore((s) => s.user);
  const count = useCartStore(selectCount);
  const logout = useLogout();

  return (
    <header className="sticky top-0 z-10 border-b bg-white/80 backdrop-blur">
      <nav className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
        <Link href="/" className="text-xl font-bold text-orange-600">
          Monge
        </Link>
        <div className="flex items-center gap-3 text-sm">
          <Link href="/cart" aria-label="Cart" className="relative p-1">
            <ShoppingCart className="size-5" />
            {hydrated && count > 0 && (
              <span className="absolute -right-2 -top-2 rounded-full bg-orange-600 px-1.5 text-xs font-semibold text-white">
                {count}
              </span>
            )}
          </Link>
          {hydrated &&
            (user ? (
              <>
                {user.role === 'vendor' && (
                  <Link href="/vendors/dashboard" className="font-medium">Dashboard</Link>
                )}
                {user.role === 'customer' && (
                  <Link href="/orders" className="font-medium">My orders</Link>
                )}
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    logout();
                    router.push('/');
                  }}
                >
                  Log out
                </Button>
              </>
            ) : (
              <>
                <Link href="/login" className="font-medium">Sign in</Link>
                <Link href="/register" className={buttonVariants({ size: 'sm' })}>Sign up</Link>
              </>
            ))}
        </div>
      </nav>
    </header>
  );
}