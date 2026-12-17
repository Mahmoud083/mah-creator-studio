"use client";

import { useState } from "react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { addDays, shortLabel, startOfWeek } from "@/components/dashboard/calendar/dates";
import { GoalProgress } from "@/components/dashboard/goals/goal-progress";
import type { Brand, Platform } from "@/components/dashboard/pipeline/types";
import { goalProgress, type GoalRecord } from "@/lib/goals";
import { useToday } from "@/lib/use-today";

export type OverviewSchedule = {
  id: string;
  content_item_id: string;
  platform_id: string;
  scheduled_on: string;
  scheduled_time: string | null;
  status: string;
  published_on: string | null;
  updated_at: string;
};
export type OverviewItem = {
  id: string;
  brand_id: string;
  title: string;
  stage: string;
  is_archived: boolean;
  video_type: string | null;
  updated_at: string;
};
export type OverviewScript = {
  id: string;
  title: string;
  brand_id: string;
  status: string;
  is_archived: boolean;
  updated_at: string;
};

const PRODUCTION_STAGES = ["scripting", "ready_to_film", "filming", "editing"];
const filterClass =
  "h-9 rounded-lg border border-input bg-transparent px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/50 [&>option]:bg-card";

function Stat({ label, value, hint }: { label: string; value: number; hint: string }) {
  return (
    <div className="rounded-xl border border-border bg-card p-4">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="mt-1 text-3xl font-semibold tracking-tight">{value}</p>
      <p className="mt-1 text-xs text-muted-foreground">{hint}</p>
    </div>
  );
}

export function OverviewView({
  schedules,
  items,
  scripts,
  goals,
  brands,
  platforms,
  weekStartsOn,
}: {
  schedules: OverviewSchedule[];
  items: OverviewItem[];
  scripts: OverviewScript[];
  goals: GoalRecord[];
  brands: Brand[];
  platforms: Platform[];
  weekStartsOn: number;
}) {
  const today = useToday();
  const [brand, setBrand] = useState("all");

  if (!today) return <div className="h-96 animate-pulse rounded-xl bg-muted" aria-busy="true" />;

  const weekStart = startOfWeek(today, weekStartsOn);
  const weekEnd = addDays(weekStart, 6);
  const inWeek = (d: string) => d >= weekStart && d <= weekEnd;
  const brandOk = (id: string) => brand === "all" || id === brand;

  const itemsById = new Map(items.map((i) => [i.id, i]));
  const platformName = new Map(platforms.map((p) => [p.id, p.label]));

  const distinctItems = (rows: OverviewSchedule[]) =>
    new Set(rows.filter((s) => brandOk(itemsById.get(s.content_item_id)?.brand_id ?? "")).map((s) => s.content_item_id))
      .size;

  const publishedThisWeek = distinctItems(
    schedules.filter((s) => s.status === "published" && inWeek(s.published_on ?? s.scheduled_on)),
  );
  const plannedThisWeek = distinctItems(
    schedules.filter((s) => s.status === "planned" && inWeek(s.scheduled_on)),
  );
  const draftScripts = scripts.filter(
    (s) => !s.is_archived && s.status === "draft" && brandOk(s.brand_id),
  ).length;
  const inProduction = items.filter(
    (i) => !i.is_archived && PRODUCTION_STAGES.includes(i.stage) && brandOk(i.brand_id),
  ).length;

  const upcoming = schedules
    .filter(
      (s) =>
        s.status === "planned" &&
        s.scheduled_on >= today &&
        brandOk(itemsById.get(s.content_item_id)?.brand_id ?? ""),
    )
    .sort((a, b) =>
      `${a.scheduled_on}${a.scheduled_time ?? "99:99"}`.localeCompare(
        `${b.scheduled_on}${b.scheduled_time ?? "99:99"}`,
      ),
    )
    .slice(0, 5);

  type Recent = { key: string; label: string; title: string; at: string; href: string };
  const recent: Recent[] = [
    ...items
      .filter((i) => brandOk(i.brand_id))
      .map((i) => ({
        key: `i-${i.id}`,
        label: "Pipeline item",
        title: i.title,
        at: i.updated_at,
        href: "/dashboard/pipeline",
      })),
    ...scripts
      .filter((s) => brandOk(s.brand_id))
      .map((s) => ({
        key: `s-${s.id}`,
        label: "Script",
        title: s.title,
        at: s.updated_at,
        href: `/dashboard/scripts/${s.id}`,
      })),
    ...schedules
      .filter((s) => brandOk(itemsById.get(s.content_item_id)?.brand_id ?? ""))
      .map((s) => ({
        key: `c-${s.id}`,
        label: "Calendar entry",
        title: itemsById.get(s.content_item_id)?.title ?? "Untitled",
        at: s.updated_at,
        href: "/dashboard/calendar",
      })),
  ]
    .sort((a, b) => b.at.localeCompare(a.at))
    .slice(0, 8);

  const visibleGoals = goals.filter((g) => g.is_active && (brand === "all" || !g.brand_id || g.brand_id === brand));

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center gap-3">
        <select
          aria-label="Filter by brand"
          value={brand}
          onChange={(e) => setBrand(e.target.value)}
          className={filterClass}
        >
          <option value="all">All brands</option>
          {brands.map((b) => (
            <option key={b.id} value={b.id}>
              {b.name}
            </option>
          ))}
        </select>
        <p className="text-sm text-muted-foreground">
          This week: {shortLabel(weekStart)} – {shortLabel(weekEnd)}
        </p>
      </div>

      <section aria-label="Quick actions" className="flex flex-wrap gap-2">
        <Link href="/dashboard/scripts/new" className={buttonVariants()}>
          Write a script
        </Link>
        <Link href="/dashboard/pipeline" className={buttonVariants({ variant: "outline" })}>
          Open pipeline
        </Link>
        <Link href="/dashboard/calendar" className={buttonVariants({ variant: "outline" })}>
          Open calendar
        </Link>
        <Link href="/dashboard/goals" className={buttonVariants({ variant: "outline" })}>
          Manage goals
        </Link>
      </section>

      <section aria-label="This week" className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat label="Published this week" value={publishedThisWeek} hint="Calendar entries marked Published" />
        <Stat label="Planned this week" value={plannedThisWeek} hint="Scheduled, not yet published" />
        <Stat label="Draft scripts" value={draftScripts} hint="Scripts with status Draft" />
        <Stat label="In production" value={inProduction} hint="Scripting through Editing" />
      </section>

      <section aria-labelledby="goals-heading" className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 id="goals-heading" className="text-base font-semibold">
            Goals
          </h2>
          <Link href="/dashboard/goals" className="text-sm text-muted-foreground hover:text-foreground">
            Manage
          </Link>
        </div>
        {visibleGoals.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No active goals. Add one on the Goals page to see your progress here.
          </p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {visibleGoals.map((g) => {
              const p = goalProgress(g, today, schedules, itemsById);
              return (
                <GoalProgress
                  key={g.id}
                  goal={g}
                  count={p.count}
                  start={p.start}
                  end={p.end}
                  started={p.started}
                />
              );
            })}
          </div>
        )}
      </section>

      <div className="grid gap-8 lg:grid-cols-2">
        <section aria-labelledby="upcoming-heading" className="space-y-3">
          <h2 id="upcoming-heading" className="text-base font-semibold">
            Upcoming scheduled
          </h2>
          {upcoming.length === 0 ? (
            <p className="text-sm text-muted-foreground">Nothing scheduled ahead. Plan something on the calendar.</p>
          ) : (
            <ul className="space-y-2">
              {upcoming.map((s) => (
                <li
                  key={s.id}
                  className="flex items-center justify-between gap-3 rounded-lg border border-border px-3 py-2 text-sm"
                >
                  <span className="min-w-0 truncate">{itemsById.get(s.content_item_id)?.title ?? "Untitled"}</span>
                  <span className="shrink-0 text-xs text-muted-foreground">
                    {platformName.get(s.platform_id)} · {shortLabel(s.scheduled_on)}
                    {s.scheduled_time ? ` ${s.scheduled_time.slice(0, 5)}` : ""}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section aria-labelledby="recent-heading" className="space-y-3">
          <h2 id="recent-heading" className="text-base font-semibold">
            Recently updated
          </h2>
          {recent.length === 0 ? (
            <p className="text-sm text-muted-foreground">Nothing yet. Your latest changes will show up here.</p>
          ) : (
            <ul className="space-y-2">
              {recent.map((r) => (
                <li key={r.key}>
                  <Link
                    href={r.href}
                    className="flex items-center justify-between gap-3 rounded-lg border border-border px-3 py-2 text-sm hover:bg-accent/40"
                  >
                    <span className="min-w-0 truncate">{r.title}</span>
                    <span className="shrink-0 text-xs text-muted-foreground">
                      {r.label} · {r.at.slice(0, 10)}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
