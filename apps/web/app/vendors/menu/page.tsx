"use client";

import { ArrowLeft, Pencil, Plus, Trash2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { CategoryManager } from "@/components/vendor/CategoryManager";
import { MenuItemFormDialog } from "@/components/vendor/MenuItemFormDialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useMyCategories } from "@/hooks/use-categories";
import {
  useDeleteMenuItem,
  useMyMenuItems,
  useUpdateMenuItem,
} from "@/hooks/use-menu-items";
import { useRequireRole } from "@/hooks/use-require-role";
import { categoryIdOf, formatNaira } from "@/lib/format";
import type { MenuItem } from "@/types";

export default function VendorMenuPage() {
  const { ready } = useRequireRole("vendor");
  const { data: categories = [] } = useMyCategories();
  const { data: items = [], isLoading } = useMyMenuItems();
  const update = useUpdateMenuItem();
  const remove = useDeleteMenuItem();

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<MenuItem | null>(null);

  if (!ready || isLoading) return <p className="p-8">Loading…</p>;

  const groups = categories.map((c) => ({
    category: c,
    items: items.filter((i) => categoryIdOf(i) === c._id),
  }));

  return (
    <main className="mx-auto max-w-3xl space-y-6 px-4 py-10">
      <Link
        href="/vendors/dashboard"
        className="inline-flex items-center gap-1 text-sm text-muted-foreground"
      >
        <ArrowLeft className="size-4" /> Dashboard
      </Link>

      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Menu</h1>
        <Button
          disabled={categories.length === 0}
          onClick={() => {  
            setEditing(null);
            setOpen(true);
          }}
        >
          <Plus className="mr-1 size-4" /> Add item
        </Button>
      </header>

      <CategoryManager categories={categories} />

      {categories.length === 0 && (
        <p className="text-sm text-muted-foreground">
          Add a category before adding menu items.
        </p>
      )}

      {groups.map(({ category, items }) => (
        <Card key={category._id}>
          <CardHeader>
            <CardTitle className="text-lg">{category.name}</CardTitle>
          </CardHeader>
          <CardContent className="divide-y">
            {items.length === 0 && (
              <p className="text-sm text-muted-foreground">
                No items in this category yet.
              </p>
            )}
            {items.map((item) => (
              <div
                key={item._id}
                className="flex items-center justify-between gap-4 py-3"
              >
                <div className="min-w-0">
                  <p className="font-medium">{item.name}</p>
                  {item.description && (
                    <p className="truncate text-sm text-muted-foreground">
                      {item.description}
                    </p>
                  )}
                  <p className="text-sm font-semibold">
                    {formatNaira(item.price)}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <Badge variant={item.isAvailable ? "default" : "secondary"}>
                    {item.isAvailable ? "Available" : "Hidden"}
                  </Badge>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      update.mutate({
                        id: item._id,
                        input: { isAvailable: !item.isAvailable },
                      })
                    }
                  >
                    {item.isAvailable ? "Hide" : "Show"}
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Edit"
                    onClick={() => {
                      setEditing(item);
                      setOpen(true);
                    }}
                  >
                    <Pencil className="size-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Delete"
                    onClick={() =>
                      confirm(`Delete "${item.name}"?`) &&
                      remove.mutate(item._id)
                    }
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      ))}

      <MenuItemFormDialog
        key={editing?._id ?? "new"}
        open={open}
        onOpenChange={setOpen}
        categories={categories}
        item={editing}
      />
    </main>
  );
}
