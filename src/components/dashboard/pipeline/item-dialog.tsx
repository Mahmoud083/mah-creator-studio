"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  createContentItem,
  deleteContentItem,
  setItemArchived,
  updateContentItem,
  type ActionResult,
} from "@/lib/actions/content";
import { PRIORITIES, STAGES, VIDEO_TYPES } from "@/lib/constants/content";
import type { Brand, Item, Platform } from "./types";

const fieldClass =
  "h-9 w-full rounded-lg border border-input bg-transparent px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/50 [&>option]:bg-card";

export function ItemDialog({
  item,
  brands,
  platforms,
  defaultBrandId,
  onClose,
}: {
  item: Item | null;
  brands: Brand[];
  platforms: Platform[];
  defaultBrandId: string;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (el && !el.open) el.showModal();
  }, []);

  async function run(fn: () => Promise<ActionResult>) {
    setPending(true);
    setError(null);
    try {
      const result = await fn();
      if (result.error) {
        setError(result.error);
        return;
      }
      onClose();
    } catch {
      setError("Something went wrong. Check your connection and try again.");
    } finally {
      setPending(false);
    }
  }

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    void run(() => (item ? updateContentItem(item.id, fd) : createContentItem(fd)));
  }

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) ref.current?.close();
      }}
      aria-labelledby="item-dialog-title"
      className="m-auto max-h-[90vh] w-[calc(100%-2rem)] max-w-lg overflow-y-auto rounded-xl border border-border bg-card p-0 text-card-foreground backdrop:bg-black/60"
    >
      <form onSubmit={onSubmit} className="space-y-4 p-6">
        <h2 id="item-dialog-title" className="text-lg font-semibold tracking-tight">
          {item ? "Edit item" : "New item"}
        </h2>

        <div className="space-y-2">
          <Label htmlFor="item-title">Title</Label>
          <Input
            id="item-title"
            name="title"
            defaultValue={item?.title ?? ""}
            required
            maxLength={160}
            autoFocus
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="item-brand">Brand</Label>
            <select
              id="item-brand"
              name="brand_id"
              defaultValue={item?.brand_id ?? defaultBrandId}
              className={fieldClass}
              required
            >
              {brands.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="item-stage">Stage</Label>
            <select
              id="item-stage"
              name="stage"
              defaultValue={item?.stage ?? "idea"}
              className={fieldClass}
            >
              {STAGES.map((s) => (
                <option key={s.key} value={s.key}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="item-priority">Priority</Label>
            <select
              id="item-priority"
              name="priority"
              defaultValue={item?.priority ?? "medium"}
              className={fieldClass}
            >
              {PRIORITIES.map((p) => (
                <option key={p} value={p}>
                  {p.charAt(0).toUpperCase() + p.slice(1)}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="item-due">Due date</Label>
            <Input id="item-due" name="due_date" type="date" defaultValue={item?.due_date ?? ""} />
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="item-type">Content type</Label>
            <select
              id="item-type"
              name="video_type"
              defaultValue={item?.video_type ?? ""}
              className={fieldClass}
            >
              <option value="">Not set</option>
              {VIDEO_TYPES.map((t) => (
                <option key={t.key} value={t.key}>
                  {t.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <fieldset className="space-y-2">
          <legend className="text-sm font-medium">Platforms</legend>
          <div className="flex flex-wrap gap-x-4 gap-y-2">
            {platforms.map((p) => (
              <label key={p.id} className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  name="platform_ids"
                  value={p.id}
                  defaultChecked={item?.platform_ids.includes(p.id) ?? false}
                  className="size-4"
                />
                {p.label}
              </label>
            ))}
            {platforms.length === 0 && (
              <p className="text-sm text-muted-foreground">No platforms are enabled.</p>
            )}
          </div>
        </fieldset>

        <div className="space-y-2">
          <Label htmlFor="item-notes">Notes</Label>
          <textarea
            id="item-notes"
            name="notes"
            defaultValue={item?.notes ?? ""}
            rows={4}
            maxLength={5000}
            className="flex min-h-24 w-full rounded-lg border border-input bg-transparent px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
          />
        </div>

        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <div className="flex flex-wrap items-center gap-2">
            {item &&
              (confirmDelete ? (
                <>
                  <span className="text-sm text-destructive">Delete permanently?</span>
                  <Button
                    type="button"
                    variant="destructive"
                    size="sm"
                    disabled={pending}
                    onClick={() => void run(() => deleteContentItem(item.id))}
                  >
                    Yes, delete
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setConfirmDelete(false)}
                  >
                    Keep it
                  </Button>
                </>
              ) : (
                <>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    disabled={pending}
                    onClick={() => void run(() => setItemArchived(item.id, !item.is_archived))}
                  >
                    {item.is_archived ? "Unarchive" : "Archive"}
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    disabled={pending}
                    onClick={() => setConfirmDelete(true)}
                  >
                    Delete
                  </Button>
                </>
              ))}
          </div>
          <div className="flex items-center gap-2">
            <Button type="button" variant="outline" onClick={() => ref.current?.close()}>
              Cancel
            </Button>
            <Button type="submit" disabled={pending}>
              {pending ? "Saving…" : item ? "Save" : "Create"}
            </Button>
          </div>
        </div>
      </form>
    </dialog>
  );
}
