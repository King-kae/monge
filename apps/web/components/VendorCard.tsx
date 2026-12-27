import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import type { Vendor } from '@/types';

export function VendorCard({ vendor }: { vendor: Vendor }) {
  const place = [vendor.address?.city, vendor.address?.state].filter(Boolean).join(', ');
  return (
    <Link href={`/vendors/${vendor.slug}`}>
      <Card className="overflow-hidden transition hover:shadow-md">
        <div className="flex h-32 items-center justify-center bg-gradient-to-br from-orange-100 to-orange-200 text-4xl">
          {vendor.coverUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={vendor.coverUrl} alt="" className="h-full w-full object-cover" />
          ) : (
            '🍲'
          )}
        </div>
        <CardContent className="space-y-1 p-4">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-semibold">{vendor.businessName}</h3>
            <Badge variant={vendor.isOpen ? 'default' : 'secondary'}>
              {vendor.isOpen ? 'Open' : 'Closed'}
            </Badge>
          </div>
          {place && <p className="text-xs text-muted-foreground">{place}</p>}
          {vendor.description && (
            <p className="line-clamp-2 text-sm text-muted-foreground">{vendor.description}</p>
          )}
        </CardContent>
      </Card>
    </Link>
  );
}