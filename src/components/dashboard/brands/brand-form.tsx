"use client";

import { useActionState, useState } from "react";
import { updateBrand, type FormState } from "@/lib/actions/brands";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type Brand = {
  id: string;
  name: string;
  username: string | null;
  description: string | null;
  accent_color: string;
  is_active: boolean;
};

export function BrandForm({ brand }: { brand: Brand }) {
  const [state, formAction, pending] = useActionState<FormState, FormData>(
    updateBrand.bind(null, brand.id),
    {},
  );
  const [color, setColor] = useState(brand.accent_color);

  return (
    <form action={formAction} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="name">Name</Label>
        <Input id="name" name="name" defaultValue={brand.name} required maxLength={80} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="username">Username</Label>
        <Input id="username" name="username" defaultValue={brand.username ?? ""} maxLength={60} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <textarea
          id="description"
          name="description"
          defaultValue={brand.description ?? ""}
          maxLength={1000}
          rows={4}
          className="flex min-h-24 w-full rounded-lg border border-input bg-transparent px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="accent_color">Accent color</Label>
        <div className="flex items-center gap-3">
          <input
            type="color"
            aria-label="Pick accent color"
            value={color}
            onChange={(e) => setColor(e.target.value)}
            className="h-9 w-12 cursor-pointer rounded-md border border-input bg-transparent p-1"
          />
          <Input
            id="accent_color"
            name="accent_color"
            value={color}
            onChange={(e) => setColor(e.target.value)}
            className="max-w-32 font-mono"
            maxLength={7}
          />
        </div>
      </div>
      <div className="flex items-center gap-2">
        <input
          id="is_active"
          name="is_active"
          type="checkbox"
          defaultChecked={brand.is_active}
          className="size-4"
        />
        <Label htmlFor="is_active">Active (visible on the public site)</Label>
      </div>
      {state.error && (
        <p role="alert" className="text-sm text-destructive">
          {state.error}
        </p>
      )}
      {state.ok && (
        <p role="status" className="text-sm text-muted-foreground">
          Saved.
        </p>
      )}
      <Button type="submit" disabled={pending}>
        {pending ? "Saving…" : "Save brand"}
      </Button>
    </form>
  );
}