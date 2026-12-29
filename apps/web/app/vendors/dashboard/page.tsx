"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useLogout } from "@/hooks/use-auth";
import { useCreateVendor, useMyVendor } from "@/hooks/use-vendors";
import { ApiError } from "@/lib/api";
import { btnCls, cardCls, inputCls } from "@/lib/ui";
import { useAuthStore, useHydrated } from "@/stores/auth.store";

export default function VendorDashboard() {
  const router = useRouter();
  const hydrated = useHydrated();
  const user = useAuthStore((s) => s.user);
  const logout = useLogout();
  const { data: vendor, error, isLoading } = useMyVendor();
  const needsProfile = error instanceof ApiError && error.status === 404;

  useEffect(() => {
    if (hydrated && (!user || user.role !== "vendor")) router.replace("/login");
  }, [hydrated, user, router]);

  if (!hydrated || !user || isLoading) return <p className="p-8">Loading…</p>;
  if (error && !needsProfile)
    return <p className="p-8 text-red-600">{error.message}</p>;

  return (
    <main className="mx-auto max-w-3xl space-y-6 px-4 py-10">
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Vendor dashboard</h1>
        <button
          onClick={() => {
            logout();
            router.push("/login");
          }}
          className="text-sm text-neutral-600 underline"
        >
          Log out
        </button>
      </header>

      {!vendor ? (
        <CreateBusinessForm />
      ) : (
        <section className={`${cardCls} space-y-3`}>
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-xl font-semibold">{vendor.businessName}</h2>
              <p className="text-sm text-neutral-600">{vendor.description}</p>
            </div>
            <span className="rounded-full bg-neutral-100 px-3 py-1 text-xs font-medium capitalize">
              {vendor.status}
            </span>
          </div>
          <div className="flex gap-3 pt-2 text-sm">
            <Link
              href="/vendors/menu"
              className="rounded-lg bg-orange-600 px-4 py-2 font-semibold text-white"
            >
              Manage menu
            </Link>
            <Link
              href="/vendor/orders"
              className="rounded-lg border px-4 py-2 font-semibold"
            >
              Orders
            </Link>
            <Link
              href={`/vendors/${vendor.slug}`}
              className="rounded-lg border px-4 py-2 font-semibold"
            >
              View public page
            </Link>
          </div>
        </section>
      )}
    </main>
  );
}

function CreateBusinessForm() {
  const create = useCreateVendor();
  const [form, setForm] = useState({
    businessName: "",
    description: "",
    city: "",
    state: "",
  });

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    create.mutate({
      businessName: form.businessName,
      description: form.description || undefined,
      address: { city: form.city || undefined, state: form.state || undefined },
    });
  }

  return (
    <form onSubmit={onSubmit} className={`${cardCls} space-y-4`}>
      <h2 className="text-xl font-semibold">Set up your business</h2>
      <p className="text-sm text-neutral-600">
        Tell customers who you are. You can edit this later.
      </p>
      {create.error && (
        <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {create.error.message}
        </p>
      )}
      <input
        className={inputCls}
        placeholder="Business name"
        required
        minLength={2}
        value={form.businessName}
        onChange={(e) => setForm({ ...form, businessName: e.target.value })}
      />
      <textarea
        className={inputCls}
        rows={3}
        placeholder="Short description"
        value={form.description}
        onChange={(e) => setForm({ ...form, description: e.target.value })}
      />
      <div className="grid grid-cols-2 gap-3">
        <input
          className={inputCls}
          placeholder="City"
          value={form.city}
          onChange={(e) => setForm({ ...form, city: e.target.value })}
        />
        <input
          className={inputCls}
          placeholder="State"
          value={form.state}
          onChange={(e) => setForm({ ...form, state: e.target.value })}
        />
      </div>
      <button className={btnCls} disabled={create.isPending}>
        {create.isPending ? "Creating…" : "Create business"}
      </button>
    </form>
  );
}
