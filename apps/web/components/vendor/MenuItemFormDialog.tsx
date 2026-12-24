'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { useCreateMenuItem, useUpdateMenuItem } from '@/hooks/use-menu-items';
import { categoryIdOf, koboToNaira, nairaToKobo } from '@/lib/format';
import type { Category, MenuItem } from '@/types';

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  categories: Category[];
  item?: MenuItem | null;
};

const EMPTY = { categoryId: '', name: '', description: '', price: '', imageUrl: '' };

export function MenuItemFormDialog({ open, onOpenChange, categories, item }: Props) {
  const create = useCreateMenuItem();
  const update = useUpdateMenuItem();
  const pending = create.isPending || update.isPending;

  const [form, setForm] = useState(
    item
      ? {
          categoryId: categoryIdOf(item) ?? '',
          name: item.name,
          description: item.description ?? '',
          price: koboToNaira(item.price),
          imageUrl: item.imageUrl ?? '',
        }
      : EMPTY,
  );

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.categoryId) return toast.error('Choose a category');

    const payload = {
      categoryId: form.categoryId,
      name: form.name.trim(),
      description: form.description,
      price: nairaToKobo(form.price),
      imageUrl: form.imageUrl || undefined,
    };
    const done = {
      onSuccess: () => {
        onOpenChange(false);
        if (!item) setForm(EMPTY);
      },
    };
    if (item) update.mutate({ id: item._id, input: payload }, done);
    else create.mutate(payload, done);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{item ? 'Edit item' : 'Add menu item'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={onSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label>Category</Label>
            <Select value={form.categoryId ?? ''} onValueChange={(v) => setForm({ ...form, categoryId: v ?? '' })}>
              <SelectTrigger>
                <SelectValue placeholder="Choose a category" />
              </SelectTrigger>
              <SelectContent>
                {categories.map((c) => (
                  <SelectItem key={c._id} value={c._id}>{c.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="name">Name</Label>
            <Input id="name" required minLength={2} value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="price">Price (₦)</Label>
            <Input id="price" type="number" required min={0} step="0.01" value={form.price}
              onChange={(e) => setForm({ ...form, price: e.target.value })} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="desc">Description</Label>
            <Textarea id="desc" rows={3} value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="img">Image URL (optional)</Label>
            <Input id="img" type="url" placeholder="https://…" value={form.imageUrl}
              onChange={(e) => setForm({ ...form, imageUrl: e.target.value })} />
          </div>
          <Button className="w-full" type="submit" disabled={pending}>
            {pending ? 'Saving…' : item ? 'Save changes' : 'Add item'}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}