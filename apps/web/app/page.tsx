'use client';

import { useState } from 'react';
import { VendorCard } from '@/components/VendorCard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useDebounce } from '@/hooks/use-debounce';
import { useVendors } from '@/hooks/use-vendors';

export default function HomePage() {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const debounced = useDebounce(search.trim(), 400);
  const { data, isLoading, error } = useVendors({ search: debounced || undefined, page });

  return (
    <main className="mx-auto max-w-5xl space-y-8 px-4 py-10">
      <section className="space-y-4 text-center">
        <h1 className="text-3xl font-bold sm:text-4xl">Hungry? Order from local vendors.</h1>
        <p className="text-muted-foreground">Browse kitchens near you and order in a few taps.</p>
        <Input
          className="mx-auto max-w-md"
          placeholder="Search vendors…"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
        />
      </section>

      {isLoading && <p className="text-center">Loading vendors…</p>}
      {error && <p className="text-center text-red-600">{error.message}</p>}
      {data && data.items.length === 0 && (
        <p className="text-center text-muted-foreground">No vendors found.</p>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {data?.items.map((v) => <VendorCard key={v._id} vendor={v} />)}
      </div>

      {data && data.pages > 1 && (
        <div className="flex items-center justify-center gap-3">
          <Button type="button" variant="outline" size="sm" disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}>Previous</Button>
          <span className="text-sm">Page {data.page} of {data.pages}</span>
          <Button type="button" variant="outline" size="sm" disabled={page >= data.pages}
            onClick={() => setPage((p) => p + 1)}>Next</Button>
        </div>
      )}
    </main>
  );
}