"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useLogin } from '@/hooks/use-auth';
import { btnCls, cardCls, inputCls } from "@/lib/ui";

export default function LoginPage() {
  const router = useRouter();
  const login = useLogin();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    login.mutate(
      { email, password },
      {
        onSuccess: ({ user }) =>
          router.push(user.role === 'vendor' ? '/vendors/dashboard' : '/'),
      },
    );
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-md items-center px-4">
      <form onSubmit={onSubmit} className={`${cardCls} w-full space-y-4`}>
        <h1 className="text-2xl font-bold">Welcome back</h1>
        {login.error && (
          <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
            {login.error.message}
          </p>
        )}
        <input
          className={inputCls}
          type="email"
          placeholder="Email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <input
          className={inputCls}
          type="password"
          placeholder="Password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <button className={btnCls} disabled={login.isPending}>
          {login.isPending ? "Signing in…" : "Sign in"}
        </button>
        <p className="text-center text-sm text-neutral-600">
          New to Monge?{" "}
          <Link href="/register" className="font-semibold text-orange-600">
            Create an account
          </Link>
        </p>
      </form>
    </main>
  );
}
