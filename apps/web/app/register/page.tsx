'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useRegister } from '@/hooks/use-auth';
// import { useAuth } from "@/lib/auth-store";
import { btnCls, cardCls, inputCls } from '@/lib/ui';

export default function RegisterPage() {
  const register = useRegister();
  const router = useRouter();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [role, setRole] = useState<'customer' | 'vendor'>('customer');
            //   const [error, setError] = useState('');
            //   const [busy, setBusy] = useState(false);

function onSubmit(e: React.FormEvent) {
  e.preventDefault();
  register.mutate(
    { ...form, role },
    {
      onSuccess: ({ user }) =>
        router.push(user.role === 'vendor' ? '/vendors/dashboard' : '/'),
    },
  );
}
  return (
    <main className="mx-auto flex min-h-screen max-w-md items-center px-4">
      <form onSubmit={onSubmit} className={`${cardCls} w-full space-y-4`}>
        <h1 className="text-2xl font-bold">Create your account</h1>
        {register.error && (
          <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
            {register.error.message}
          </p>
        )}

        <div className="grid grid-cols-2 gap-2 text-sm">
          {(['customer', 'vendor'] as const).map((r) => (
            <button type="button" key={r} onClick={() => setRole(r)}
              className={`rounded-lg border px-3 py-2 font-medium ${
                role === r ? 'border-orange-600 bg-orange-50 text-orange-700' : 'border-neutral-300'
              }`}>
              {r === 'customer' ? 'I want to order' : 'I sell food'}
            </button>
          ))}
        </div>

        <input className={inputCls} placeholder="Full name" required minLength={2}
          value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <input className={inputCls} type="email" placeholder="Email" required
          value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        <input className={inputCls} type="password" placeholder="Password (min 8 characters)" required minLength={8}
          value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
        <button className={btnCls} disabled={register.isPending}>
          {register.isPending ? 'Creating…' : 'Create account'}
        </button>
        <p className="text-center text-sm text-neutral-600">
          Already have an account?{' '}
          <Link href="/login" className="font-semibold text-orange-600">Sign in</Link>
        </p>
      </form>
    </main>
  );
}