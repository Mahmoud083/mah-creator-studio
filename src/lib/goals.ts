import { addDays, parseIso } from "@/components/dashboard/calendar/dates";

export type GoalRecord = {
  id: string;
  title: string;
  brand_id: string | null;
  platform_id: string | null;
  video_type: string | null;
  target_count: number;
  period_days: number;
  start_date: string;
  is_active: boolean;
};

export type ProgressSchedule = {
  content_item_id: string;
  platform_id: string;
  scheduled_on: string;
  status: string;
  published_on: string | null;
};

export type ProgressItem = { id: string; brand_id: string; video_type: string | null };

export function daysBetween(a: string, b: string) {
  return Math.round((parseIso(b).getTime() - parseIso(a).getTime()) / 86400000);
}

/** The repeating window the goal is in right now. A new window starts fresh every period. */
export function currentPeriod(goal: Pick<GoalRecord, "start_date" | "period_days">, today: string) {
  if (today < goal.start_date) {
    return {
      start: goal.start_date,
      end: addDays(goal.start_date, goal.period_days - 1),
      started: false,
    };
  }
  const n = Math.floor(daysBetween(goal.start_date, today) / goal.period_days);
  const start = addDays(goal.start_date, n * goal.period_days);
  return { start, end: addDays(start, goal.period_days - 1), started: true };
}

/**
 * Counts distinct pipeline items that have a Published calendar entry inside the current window
 * and match the goal's brand, platform and content type. A video cross-posted to three platforms
 * counts once, unless the goal is limited to one platform.
 */
export function goalProgress(
  goal: GoalRecord,
  today: string,
  schedules: ProgressSchedule[],
  itemsById: Map<string, ProgressItem>,
) {
  const period = currentPeriod(goal, today);
  if (!period.started) return { ...period, count: 0 };

  const done = new Set<string>();
  for (const s of schedules) {
    if (s.status !== "published") continue;
    const date = s.published_on ?? s.scheduled_on;
    if (date < period.start || date > period.end) continue;
    const item = itemsById.get(s.content_item_id);
    if (!item) continue;
    if (goal.brand_id && item.brand_id !== goal.brand_id) continue;
    if (goal.platform_id && s.platform_id !== goal.platform_id) continue;
    if (goal.video_type && item.video_type !== goal.video_type) continue;
    done.add(item.id);
  }
  return { ...period, count: done.size };
}

export function periodLabel(days: number) {
  if (days === 7) return "Every week";
  if (days === 14) return "Every 2 weeks";
  if (days === 28) return "Every 4 weeks";
  return `Every ${days} days`;
}
