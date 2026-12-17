"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { Brand, Platform } from "@/components/dashboard/pipeline/types";
import { deleteSchedule, saveSchedule, type ActionResult } from "@/lib/actions/schedule";
import { SCHEDULE_STATUSES } from "@/lib/constants/schedule";
import type { CalItem, ScheduleEntry } from "./types";

const fieldClass =
  "h-9 w-full rounded-lg border border-input bg-transparent px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/50 [&>option]:bg-card";

export function ScheduleDialog({
  entry,
  defaultDate,
  items,
  brands,
  platforms,
  onClose,
}: {
  entry: ScheduleEntry | null;
  defaultDate: string;
  items: CalItem[];
  brands: Brand[];
  platforms: Platform[];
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

  const brandName = new Map(brands.map((b) => [b.id, b.name]));
  const options = items.filter((i) => !i.is_archived || i.id === entry?.content_item_id);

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
    void run(() => saveSchedule(entry?.id ?? null, fd));
  }

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) ref.current?.close();
      }}
      aria-labelledby="schedule-dialog-title"
      className="m-auto max-h-[90vh] w-[calc(100%-2rem)] max-w-lg overflow-y-auto rounded-xl border border-border bg-card p-0 text-card-foreground backdrop:bg-black/60"
    >
      <form onSubmit={onSubmit} className="space-y-4 p-6">
        <h2 id="schedule-dialog-title" className="text-lg font-semibold tracking-tight">
          {entry ? "Edit schedule entry" : "Schedule content"}
        </h2>

        <div className="space-y-2">
          <Label htmlFor="sch-item">Pipeline item</Label>
          <select
            id="sch-item"
            name="content_item_id"
            defaultValue={entry?.content_item_id ?? ""}
            required
            className={fieldClass}
          >
            <option value="" disabled>
              Choose an item…
            </option>
            {options.map((i) => (
              <option key={i.id} value={i.id}>
                {i.title} · {brandName.get(i.brand_id) ?? "Unknown brand"}
              </option>
            ))}
          </select>
          {options.length === 0 && (
            <p className="text-xs text-muted-foreground">
              Add an item in the Pipeline first, then schedule it here.
            </p>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="sch-platform">Platform</Label>
            <select
              id="sch-platform"
              name="platform_id"
              defaultValue={entry?.platform_id ?? platforms[0]?.id ?? ""}
              required
              className={fieldClass}
            >
              {platforms.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="sch-status">Status</Label>
            <select
              id="sch-status"
              name="status"
              defaultValue={entry?.status ?? "planned"}
              className={fieldClass}
            >
              {SCHEDULE_STATUSES.map((s) => (
                <option key={s.key} value={s.key}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="sch-date">Date</Label>
            <Input
              id="sch-date"
              name="scheduled_on"
              type="date"
              required
              defaultValue={entry?.scheduled_on ?? defaultDate}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="sch-time">Time (optional)</Label>
            <Input
              id="sch-time"
              name="scheduled_time"
              type="time"
              defaultValue={entry?.scheduled_time?.slice(0, 5) ?? ""}
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="sch-url">Link to the published post (optional)</Label>
          <Input
            id="sch-url"
            name="external_url"
            type="url"
            placeholder="https://"
            defaultValue={entry?.external_url ?? ""}
            maxLength={500}
          />
        </div>

        <p className="text-xs text-muted-foreground">
          This is a planning note. Nothing is posted to any platform automatically.
        </p>

        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <div className="flex items-center gap-2">
            {entry &&
              (confirmDelete ? (
                <>
                  <span className="text-sm text-destructive">Delete this entry?</span>
                  <Button
                    type="button"
                    variant="destructive"
                    size="sm"
                    disabled={pending}
                    onClick={() => void run(() => deleteSchedule(entry.id))}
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
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  disabled={pending}
                  onClick={() => setConfirmDelete(true)}
                >
                  Delete
                </Button>
              ))}
          </div>
          <div className="flex items-center gap-2">
            <Button type="button" variant="outline" onClick={() => ref.current?.close()}>
              Cancel
            </Button>
            <Button type="submit" disabled={pending || options.length === 0}>
              {pending ? "Saving…" : "Save"}
            </Button>
          </div>
        </div>
      </form>
    </dialog>
  );
}
