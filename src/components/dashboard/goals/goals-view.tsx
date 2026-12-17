"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { localToday, startOfWeek } from "@/components/dashboard/calendar/dates";
import type { Brand, Platform } from "@/components/dashboard/pipeline/types";
import { VIDEO_TYPES } from "@/lib/constants/content";
import {
  goalProgress,
  type GoalRecord,
  type ProgressItem,
  type ProgressSchedule,
} from "@/lib/goals";
import { useToday } from "@/lib/use-today";
import { GoalDialog } from "./goal-dialog";
import { GoalProgress } from "./goal-progress";

export function GoalsView({
  goals,
  brands,
  platforms,
  schedules,
  items,
  weekStartsOn,
}: {
  goals: GoalRecord[];
  brands: Brand[];
  platforms: Platform[];
  schedules: ProgressSchedule[];
  items: ProgressItem[];
  weekStartsOn: number;
}) {
  const today = useToday();
  const [dialog, setDialog] = useState<{ goal: GoalRecord | null; defaultStart: string } | null>(null);

  if (!today) return <div className="h-48 animate-pulse rounded-xl bg-muted" aria-busy="true" />;

  const brandName = new Map(brands.map((b) => [b.id, b.name]));
  const platformName = new Map(platforms.map((p) => [p.id, p.label]));
  const itemsById = new Map(items.map((i) => [i.id, i]));

  function scopeOf(g: GoalRecord) {
    const parts = [
      g.brand_id ? brandName.get(g.brand_id) : "All brands",
      g.platform_id ? platformName.get(g.platform_id) : "Any platform",
      g.video_type ? VIDEO_TYPES.find((t) => t.key === g.video_type)?.label : "Any type",
    ];
    return parts.filter(Boolean).join(" · ");
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button
          type="button"
          className="gap-2"
          onClick={() =>
            setDialog({ goal: null, defaultStart: startOfWeek(localToday(), weekStartsOn) })
          }
        >
          <Plus className="size-4" />
          New goal
        </Button>
      </div>

      {goals.length === 0 && (
        <p className="text-sm text-muted-foreground">
          No goals yet. Try something like &quot;Five Shorts per week&quot;.
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        {goals.map((g) => {
          const p = goalProgress(g, today, schedules, itemsById);
          return (
            <GoalProgress
              key={g.id}
              goal={g}
              count={p.count}
              start={p.start}
              end={p.end}
              started={p.started}
              scope={scopeOf(g)}
              action={
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setDialog({ goal: g, defaultStart: g.start_date })}
                >
                  Edit
                </Button>
              }
            />
          );
        })}
      </div>

      <p className="text-xs text-muted-foreground">
        Each period starts fresh. Missing a target never carries over or counts against you.
      </p>

      {dialog && (
        <GoalDialog
          key={dialog.goal?.id ?? "new"}
          goal={dialog.goal}
          defaultStart={dialog.defaultStart}
          brands={brands}
          platforms={platforms}
          onClose={() => setDialog(null)}
        />
      )}
    </div>
  );
}
