'use client';

import { Plus } from 'lucide-react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { usePublicMenu } from '@/hooks/use-menu-items';
import { useVendorBySlug } from '@/hooks/use-vendors';
import { formatNaira } from '@/lib/format';
import { useCartStore } from '@/stores/cart.store';

export default function VendorPage() {
  const { slug } = useParams<{ slug: string }>();
  const { data: vendor, isLoading, error } = useVendorBySlug(slug);
  const { data: menu = [], isLoading: menuLoading } = usePublicMenu(slug);
  const add = useCartStore((s) => s.add);

  if (isLoading) return <p className="p-8">Loading…</p>;
  if (error || !vendor) {
    return (
      <div className="p-8 text-center">
        <p className="mb-3">{error?.message ?? 'Vendor not found'}</p>
        <Link href="/" className="text-orange-600 underline">Back to vendors</Link>
      </div>
    );
  }

  const place = [vendor.address?.city, vendor.address?.state].filter(Boolean).join(', ');

  return (
    <main className="mx-auto max-w-3xl space-y-8 px-4 py-10">
      <header className="space-y-2">
        <div className="flex items-center gap-3">
          <h1 className="text-3xl font-bold">{vendor.businessName}</h1>
          <Badge variant={vendor.isOpen ? 'default' : 'secondary'}>
            {vendor.isOpen ? 'Open' : 'Closed'}
          </Badge>
        </div>
        {place && <p className="text-sm text-muted-foreground">{place}</p>}
        {vendor.description && <p>{vendor.description}</p>}
      </header>

      {menuLoading && <p>Loading menu…</p>}
      {!menuLoading && menu.length === 0 && (
        <p className="text-muted-foreground">This vendor hasn&apos;t added any items yet.</p>
      )}

      {menu.map(({ category, items }) => (
        <section key={category._id} className="space-y-3">
          <h2 className="text-xl font-semibold">{category.name}</h2>
          <div className="divide-y rounded-xl border bg-white">
            {items.map((item) => (
              <div key={item._id} className="flex items-center justify-between gap-4 p-4">
                <div className="min-w-0">
                  <p className="font-medium">{item.name}</p>
                  {item.description && (
                    <p className="text-sm text-muted-foreground">{item.description}</p>
                  )}
                  <p className="mt-1 text-sm font-semibold">{formatNaira(item.price)}</p>
                </div>
                <Button
                  type="button"
                  size="sm"
                  disabled={!vendor.isOpen}
                  onClick={() => {
                    add({
                      menuItemId: item._id,
                      vendorId: vendor._id,
                      vendorSlug: vendor.slug,
                      vendorName: vendor.businessName,
                      name: item.name,
                      price: item.price,
                    });
                    toast.success(`${item.name} added to cart`);
                  }}
                >
                  <Plus className="mr-1 size-4" /> Add
                </Button>
              </div>
            ))}
          </div>
        </section>
      ))}
    </main>
  );
}