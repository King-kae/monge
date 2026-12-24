'use client';

import { X } from 'lucide-react';
import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useCreateCategory, useDeleteCategory } from '@/hooks/use-categories';
import type { Category } from '@/types';

export function CategoryManager({ categories }: { categories: Category[] }) {
  const [name, setName] = useState('');
  const create = useCreateCategory();
  const remove = useDeleteCategory();

  function add(e: React.FormEvent) {
    e.preventDefault();
    create.mutate({ name: name.trim() }, { onSuccess: () => setName('') });
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Categories</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <form onSubmit={add} className="flex gap-2">
          <Input
            placeholder="e.g. Rice dishes, Drinks, Snacks"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <Button type="submit" disabled={create.isPending || name.trim().length < 2}>
            Add
          </Button>
        </form>
        <div className="flex flex-wrap gap-2">
          {categories.length === 0 && (
            <p className="text-sm text-muted-foreground">No categories yet. Add your first one.</p>
          )}
          {categories.map((c) => (
            <Badge key={c._id} variant="secondary" className="gap-1 py-1 pl-3 pr-1 text-sm">
              {c.name}
              <button
                aria-label={`Delete ${c.name}`}
                className="rounded-full p-0.5 hover:bg-black/10"
                onClick={() => remove.mutate(c._id)}
              >
                <X className="size-3.5" />
              </button>
            </Badge>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}