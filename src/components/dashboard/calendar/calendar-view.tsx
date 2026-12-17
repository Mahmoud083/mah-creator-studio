"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Brand, Platform } from "@/components/dashboard/pipeline/types";
import { cn } from "@/lib/utils";
import {
  MONTH_NAMES,
  WEEKDAYS,
  addDays,
  addMonths,
  dayNumber,
  localToday,
  shortLabel,
  startOfWeek,
} from "./dates";
import { ScheduleDialog } from "./schedule-dialog";
import type { CalItem, ScheduleEntry } from "./types";

const MAX_CHIPS = 3;
const filterClass =
  "h-9 rounded-lg border border-input bg-transparent px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/50 [&>option]:bg-card";

type CalEvent =
  | { kind: "schedule"; key: string; date: string; sort: string; entry: ScheduleEntry; item: CalItem }
  | { kind: "due"; key: string; date: string; sort: string; item: CalItem };

const subscribe = () => () => {};

export function CalendarView({
  schedules,
  items,
  brands,
  platforms,
  weekStartsOn,
}: {
  schedules: ScheduleEntry[];
  items: CalItem[];
  brands: Brand[];
  platforms: Platform[];
  weekStartsOn: number;
}) {
  // Empty on the server and during hydration, then the viewer's local date.
  const today = useSyncExternalStore(subscribe, localToday, () => "");
  const [anchorState, setAnchorState] = useState<string | null>(null);
  const [view, setView] = useState<"month" | "week">("month");
  const [brandFilter, setBrandFilter] = useState("all");
  const [platformFilter, setPlatformFilter] = useState("all");
  const [dialog, setDialog] = useState<{ entry: ScheduleEntry | null; date: string } | null>(null);

  const anchor = anchorState ?? today;
  if (!anchor) return <div className="h-96 animate-pulse rounded-xl bg-muted" aria-busy="true" />;

  const brandById = new Map(brands.map((b) => [b.id, b]));
  const platformById = new Map(platforms.map((p) => [p.id, p]));
  const itemById = new Map(items.map((i) => [i.id, i]));

  // Build every event, then apply the filters.
  const events: CalEvent[] = [];
  for (const entry of schedules) {
    const item = itemById.get(entry.content_item_id);
    if (!item) continue;
    if (brandFilter !== "all" && item.brand_id !== brandFilter) continue;
    if (platformFilter !== "all" && entry.platform_id !== platformFilter) continue;
    events.push({
      kind: "schedule",
      key: `s-${entry.id}`,
      date: entry.scheduled_on,
      sort: `1${entry.scheduled_time ?? "99:99"}`,
      entry,
      item,
    });
  }
  for (const item of items) {
    if (!item.due_date || item.is_archived || item.stage === "published") continue;
    if (brandFilter !== "all" && item.brand_id !== brandFilter) continue;
    if (platformFilter !== "all" && !item.platform_ids.includes(platformFilter)) continue;
    events.push({ kind: "due", key: `d-${item.id}`, date: item.due_date, sort: "0", item });
  }
  events.sort((a, b) => a.sort.localeCompare(b.sort));

  const byDate = new Map<string, CalEvent[]>();
  for (const e of events) {
    const list = byDate.get(e.date);
    if (list) list.push(e);
    else byDate.set(e.date, [e]);
  }

  const monthPrefix = anchor.slice(0, 7);
  const gridStart =
    view === "month"
      ? startOfWeek(`${monthPrefix}-01`, weekStartsOn)
      : startOfWeek(anchor, weekStartsOn);
  const days = Array.from({ length: view === "month" ? 42 : 7 }, (_, i) => addDays(gridStart, i));
  const weekdayLabels = Array.from({ length: 7 }, (_, i) => WEEKDAYS[(weekStartsOn + i) % 7]);

  const title =
    view === "month"
      ? `${MONTH_NAMES[Number(anchor.slice(5, 7)) - 1]} ${anchor.slice(0, 4)}`
      : `${shortLabel(days[0])} – ${shortLabel(days[6])}, ${days[6].slice(0, 4)}`;

  function step(direction: 1 | -1) {
    setAnchorState(view === "month" ? addMonths(anchor, direction) : addDays(anchor, 7 * direction));
  }

  function renderEvent(e: CalEvent) {
    const brand = brandById.get(e.item.brand_id);
    const dot = (
      <span
        aria-hidden="true"
        className="size-2 shrink-0 rounded-full"
        style={{ backgroundColor: brand?.accent_color ?? "#8b5cf6" }}
      />
    );
    if (e.kind === "due") {
      return (
        <Link
          key={e.key}
          href="/dashboard/pipeline"
          className="flex items-center gap-1 rounded border border-dashed border-border px-1.5 py-0.5 text-xs text-muted-foreground hover:text-foreground"
        >
          {dot}
          <span className="truncate">Due: {e.item.title}</span>
        </Link>
      );
    }
    const platform = platformById.get(e.entry.platform_id)?.label ?? "";
    return (
      <button
        key={e.key}
        type="button"
        onClick={() => setDialog({ entry: e.entry, date: e.date })}
        className={cn(
          "flex w-full items-center gap-1 rounded bg-accent/60 px-1.5 py-0.5 text-left text-xs hover:bg-accent",
          e.entry.status === "skipped" && "opacity-50 line-through",
        )}
      >
        {dot}
        <span className="truncate">
          {e.entry.status === "published" && "✓ "}
          {e.entry.scheduled_time ? `${e.entry.scheduled_time.slice(0, 5)} ` : ""}
          {e.item.title}
          {platform && ` · ${platform}`}
        </span>
      </button>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-1">
          <Button type="button" variant="outline" size="icon" aria-label="Previous" onClick={() => step(-1)}>
            <ChevronLeft className="size-4" />
          </Button>
          <Button type="button" variant="outline" size="sm" onClick={() => setAnchorState(null)}>
            Today
          </Button>
          <Button type="button" variant="outline" size="icon" aria-label="Next" onClick={() => step(1)}>
            <ChevronRight className="size-4" />
          </Button>
        </div>
        <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
        <div className="ml-auto flex items-center gap-2">
          <Button
            type="button"
            variant={view === "month" ? "default" : "outline"}
            size="sm"
            aria-pressed={view === "month"}
            onClick={() => setView("month")}
          >
            Month
          </Button>
          <Button
            type="button"
            variant={view === "week" ? "default" : "outline"}
            size="sm"
            aria-pressed={view === "week"}
            onClick={() => setView("week")}
          >
            Week
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <select
          aria-label="Filter by brand"
          value={brandFilter}
          onChange={(e) => setBrandFilter(e.target.value)}
          className={filterClass}
        >
          <option value="all">All brands</option>
          {brands.map((b) => (
            <option key={b.id} value={b.id}>
              {b.name}
            </option>
          ))}
        </select>
        <select
          aria-label="Filter by platform"
          value={platformFilter}
          onChange={(e) => setPlatformFilter(e.target.value)}
          className={filterClass}
        >
          <option value="all">All platforms</option>
          {platforms.map((p) => (
            <option key={p.id} value={p.id}>
              {p.label}
            </option>
          ))}
        </select>
        <Button
          type="button"
          className="ml-auto gap-2"
          onClick={() => setDialog({ entry: null, date: anchor })}
        >
          <Plus className="size-4" />
          Schedule
        </Button>
      </div>

      <div className="overflow-x-auto">
        <div className="min-w-[680px]">
          <div className="grid grid-cols-7 gap-px px-1 pb-1">
            {weekdayLabels.map((w) => (
              <div key={w} className="text-xs font-medium text-muted-foreground">
                {w}
              </div>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-px overflow-hidden rounded-xl border border-border bg-border">
            {days.map((day) => {
              const list = byDate.get(day) ?? [];
              const outside = view === "month" && day.slice(0, 7) !== monthPrefix;
              const visible = view === "month" ? list.slice(0, MAX_CHIPS) : list;
              const hidden = list.length - visible.length;
              return (
                <div
                  key={day}
                  className={cn(
                    "space-y-1 bg-background p-1.5",
                    view === "month" ? "min-h-24" : "min-h-48",
                    outside && "bg-muted/30",
                  )}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={cn(
                        "inline-flex size-6 items-center justify-center rounded-full text-xs",
                        day === today ? "bg-primary text-primary-foreground" : "text-muted-foreground",
                      )}
                    >
                      {dayNumber(day)}
                    </span>
                    <button
                      type="button"
                      aria-label={`Schedule something on ${shortLabel(day)}`}
                      onClick={() => setDialog({ entry: null, date: day })}
                      className="rounded p-0.5 text-muted-foreground hover:bg-accent hover:text-foreground"
                    >
                      <Plus className="size-3.5" />
                    </button>
                  </div>
                  {visible.map(renderEvent)}
                  {hidden > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        setAnchorState(day);
                        setView("week");
                      }}
                      className="text-xs text-muted-foreground hover:text-foreground"
                    >
                      +{hidden} more
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <p className="text-xs text-muted-foreground">
        Dashed items are pipeline due dates. Scheduled entries are internal planning only.
      </p>

      {dialog && (
        <ScheduleDialog
          key={dialog.entry?.id ?? `new-${dialog.date}`}
          entry={dialog.entry}
          defaultDate={dialog.date}
          items={items}
          brands={brands}
          platforms={platforms}
          onClose={() => setDialog(null)}
        />
      )}
    </div>
  );
}
