import type { Metadata } from "next";
import { connection } from "next/server";
import type { Brand, Platform } from "@/components/dashboard/pipeline/types";
import {
  OverviewView,
  type OverviewItem,
  type OverviewSchedule,
  type OverviewScript,
} from "@/components/dashboard/overview/overview-view";
import type { GoalRecord } from "@/lib/goals";
import { createClient } from "@/lib/supabase/server";

export const instant = false;
export const metadata: Metadata = { title: "Overview" };

export default async function DashboardPage() {
  await connection();
  const supabase = await createClient();

  const [schedulesRes, itemsRes, scriptsRes, goalsRes, brandsRes, platformsRes, profileRes] =
    await Promise.all([
      supabase
        .from("publishing_schedules")
        .select("id, content_item_id, platform_id, scheduled_on, scheduled_time, status, published_on, updated_at"),
      supabase
        .from("content_items")
        .select("id, brand_id, title, stage, is_archived, video_type, updated_at"),
      supabase.from("scripts").select("id, title, brand_id, status, is_archived, updated_at"),
      supabase
        .from("goals")
        .select("id, title, brand_id, platform_id, video_type, target_count, period_days, start_date, is_active")
        .eq("is_active", true)
        .order("created_at"),
      supabase.from("brands").select("id, name, accent_color").order("sort_order"),
      supabase.from("platforms").select("id, label").order("sort_order"),
      supabase.from("profiles").select("week_starts_on").maybeSingle(),
    ]);

  const failed =
    schedulesRes.error ||
    itemsRes.error ||
    scriptsRes.error ||
    goalsRes.error ||
    brandsRes.error ||
    platformsRes.error;
  const weekStartsOn = (profileRes.data as { week_starts_on: number } | null)?.week_starts_on ?? 1;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Overview</h1>
        <p className="text-sm text-muted-foreground">Where your content stands this week.</p>
      </div>
      {failed ? (
        <p role="alert" className="text-sm text-destructive">
          Could not load the overview. Please refresh the page.
        </p>
      ) : (
        <OverviewView
          schedules={(schedulesRes.data ?? []) as OverviewSchedule[]}
          items={(itemsRes.data ?? []) as OverviewItem[]}
          scripts={(scriptsRes.data ?? []) as OverviewScript[]}
          goals={(goalsRes.data ?? []) as GoalRecord[]}
          brands={(brandsRes.data ?? []) as Brand[]}
          platforms={(platformsRes.data ?? []) as Platform[]}
          weekStartsOn={weekStartsOn}
        />
      )}
    </div>
  );
}
