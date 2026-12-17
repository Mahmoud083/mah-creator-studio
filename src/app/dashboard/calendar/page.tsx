import type { Metadata } from "next";
import { connection } from "next/server";
import { CalendarView } from "@/components/dashboard/calendar/calendar-view";
import type { CalItem, ScheduleEntry } from "@/components/dashboard/calendar/types";
import type { Brand, Platform } from "@/components/dashboard/pipeline/types";
import { createClient } from "@/lib/supabase/server";

export const instant = false;
export const metadata: Metadata = { title: "Calendar" };

type ItemRow = Omit<CalItem, "platform_ids"> & {
  content_item_platforms: { platform_id: string }[];
};

export default async function CalendarPage() {
  await connection();
  const supabase = await createClient();

  const [schedulesRes, itemsRes, brandsRes, platformsRes, profileRes] = await Promise.all([
    supabase
      .from("publishing_schedules")
      .select("id, content_item_id, platform_id, scheduled_on, scheduled_time, status, external_url"),
    supabase
      .from("content_items")
      .select("id, brand_id, title, stage, due_date, is_archived, content_item_platforms(platform_id)"),
    supabase.from("brands").select("id, name, accent_color").order("sort_order"),
    supabase.from("platforms").select("id, label").eq("is_enabled", true).order("sort_order"),
    supabase.from("profiles").select("week_starts_on").maybeSingle(),
  ]);

  const failed = schedulesRes.error || itemsRes.error || brandsRes.error || platformsRes.error;
  const items: CalItem[] = ((itemsRes.data ?? []) as unknown as ItemRow[]).map(
    ({ content_item_platforms, ...rest }) => ({
      ...rest,
      platform_ids: content_item_platforms.map((p) => p.platform_id),
    }),
  );
  const weekStartsOn = (profileRes.data as { week_starts_on: number } | null)?.week_starts_on ?? 1;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Calendar</h1>
        <p className="text-sm text-muted-foreground">
          Plan when each video goes out. This is for planning only and does not post anything.
        </p>
      </div>
      {failed ? (
        <p role="alert" className="text-sm text-destructive">
          Could not load the calendar. Please refresh the page.
        </p>
      ) : (
        <CalendarView
          schedules={(schedulesRes.data ?? []) as ScheduleEntry[]}
          items={items}
          brands={(brandsRes.data ?? []) as Brand[]}
          platforms={(platformsRes.data ?? []) as Platform[]}
          weekStartsOn={weekStartsOn}
        />
      )}
    </div>
  );
}
