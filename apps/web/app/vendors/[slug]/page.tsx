import { Suspense } from 'react';
import VendorStorefront from '@/components/VendorStorefront';

export default function VendorPage() {
  return (
    <Suspense fallback={<p className="p-8">Loading…</p>}>
      <VendorStorefront />
    </Suspense>
  );
}