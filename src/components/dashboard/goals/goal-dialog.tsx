"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { Brand, Platform } from "@/components/dashboard/pipeline/types";
import { deleteGoal, saveGoal, setGoalActive, type ActionResult } from "@/lib/actions/goals";
import { VIDEO_TYPES } from "@/lib/constants/content";
import type { GoalRecord } from "@/lib/goals";

const fieldClass =
  "h-9 w-full rounded-lg border border-input bg-transparent px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/50 [&>option]:bg-card";

function presetFor(days: number) {
  return days === 7 || days === 14 || days === 28 ? String(days) : "custom";
}

export function GoalDialog({
  goal,
  defaultStart,
  brands,
  platforms,
  onClose,
}: {
  goal: GoalRecord | null;
  defaultStart: string;
  brands: Brand[];
  platforms: Platform[];
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [preset, setPreset] = useState(goal ? presetFor(goal.period_days) : "7");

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
    void run(() => saveGoal(goal?.id ?? null, fd));
  }

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) ref.current?.close();
      }}
      aria-labelledby="goal-dialog-title"
      className="m-auto max-h-[90vh] w-[calc(100%-2rem)] max-w-lg overflow-y-auto rounded-xl border border-border bg-card p-0 text-card-foreground backdrop:bg-black/60"
    >
      <form onSubmit={onSubmit} className="space-y-4 p-6">
        <h2 id="goal-dialog-title" className="text-lg font-semibold tracking-tight">
          {goal ? "Edit goal" : "New goal"}
        </h2>

        <div className="space-y-2">
          <Label htmlFor="goal-title">Title</Label>
          <Input
            id="goal-title"
            name="title"
            defaultValue={goal?.title ?? ""}
            placeholder="Five Shorts per week"
            required
            maxLength={120}
            autoFocus
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="goal-target">Target (videos)</Label>
            <Input
              id="goal-target"
              name="target_count"
              type="number"
              min={1}
              max={1000}
              required
              defaultValue={goal?.target_count ?? 5}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="goal-period">Repeats</Label>
            <select
              id="goal-period"
              name="period_preset"
              value={preset}
              onChange={(e) => setPreset(e.target.value)}
              className={fieldClass}
            >
              <option value="7">Every week</option>
              <option value="14">Every 2 weeks</option>
              <option value="28">Every 4 weeks</option>
              <option value="custom">Custom number of days</option>
            </select>
          </div>
          {preset === "custom" && (
            <div className="space-y-2">
              <Label htmlFor="goal-custom">Days per period</Label>
              <Input
                id="goal-custom"
                name="period_custom"
                type="number"
                min={1}
                max={365}
                required
                defaultValue={goal && presetFor(goal.period_days) === "custom" ? goal.period_days : 10}
              />
            </div>
          )}
          <div className="space-y-2">
            <Label htmlFor="goal-start">First period starts</Label>
            <Input
              id="goal-start"
              name="start_date"
              type="date"
              required
              defaultValue={goal?.start_date ?? defaultStart}
            />
          </div>
        </div>

        <fieldset className="space-y-3 rounded-lg border border-border p-4">
          <legend className="px-1 text-sm font-medium">What counts (optional)</legend>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-2">
              <Label htmlFor="goal-brand">Brand</Label>
              <select id="goal-brand" name="brand_id" defaultValue={goal?.brand_id ?? ""} className={fieldClass}>
                <option value="">All brands</option>
                {brands.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="goal-platform">Platform</Label>
              <select
                id="goal-platform"
                name="platform_id"
                defaultValue={goal?.platform_id ?? ""}
                className={fieldClass}
              >
                <option value="">Any platform</option>
                {platforms.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="goal-type">Content type</Label>
              <select id="goal-type" name="video_type" defaultValue={goal?.video_type ?? ""} className={fieldClass}>
                <option value="">Any type</option>
                {VIDEO_TYPES.map((t) => (
                  <option key={t.key} value={t.key}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <p className="text-xs text-muted-foreground">
            A video counts once it has a calendar entry marked Published inside the period. A video
            posted to several platforms counts once, unless the goal is limited to one platform.
          </p>
        </fieldset>

        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <div className="flex flex-wrap items-center gap-2">
            {goal &&
              (confirmDelete ? (
                <>
                  <span className="text-sm text-destructive">Delete this goal?</span>
                  <Button
                    type="button"
                    variant="destructive"
                    size="sm"
                    disabled={pending}
                    onClick={() => void run(() => deleteGoal(goal.id))}
                  >
                    Yes, delete
                  </Button>
                  <Button type="button" variant="ghost" size="sm" onClick={() => setConfirmDelete(false)}>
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
                    onClick={() => void run(() => setGoalActive(goal.id, !goal.is_active))}
                  >
                    {goal.is_active ? "Pause" : "Resume"}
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
              {pending ? "Saving…" : "Save"}
            </Button>
          </div>
        </div>
      </form>
    </dialog>
  );
}
