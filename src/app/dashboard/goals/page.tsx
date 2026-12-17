import type { Metadata } from "next";
import { connection } from "next/server";
import { GoalsView } from "@/components/dashboard/goals/goals-view";
import type { Brand, Platform } from "@/components/dashboard/pipeline/types";
import type { GoalRecord, ProgressItem, ProgressSchedule } from "@/lib/goals";
import { createClient } from "@/lib/supabase/server";

export const instant = false;
export const metadata: Metadata = { title: "Goals" };

export default async function GoalsPage() {
  await connection();
  const supabase = await createClient();

  const [goalsRes, brandsRes, platformsRes, schedulesRes, itemsRes, profileRes] = await Promise.all([
    supabase
      .from("goals")
      .select("id, title, brand_id, platform_id, video_type, target_count, period_days, start_date, is_active")
      .order("created_at"),
    supabase.from("brands").select("id, name, accent_color").order("sort_order"),
    supabase.from("platforms").select("id, label").order("sort_order"),
    supabase
      .from("publishing_schedules")
      .select("content_item_id, platform_id, scheduled_on, status, published_on"),
    supabase.from("content_items").select("id, brand_id, video_type"),
    supabase.from("profiles").select("week_starts_on").maybeSingle(),
  ]);

  const failed =
    goalsRes.error || brandsRes.error || platformsRes.error || schedulesRes.error || itemsRes.error;
  const weekStartsOn = (profileRes.data as { week_starts_on: number } | null)?.week_starts_on ?? 1;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Goals</h1>
        <p className="text-sm text-muted-foreground">
          Gentle targets for how much you publish. Progress comes from calendar entries you mark as
          Published.
        </p>
      </div>
      {failed ? (
        <p role="alert" className="text-sm text-destructive">
          Could not load goals. Please refresh the page.
        </p>
      ) : (
        <GoalsView
          goals={(goalsRes.data ?? []) as GoalRecord[]}
          brands={(brandsRes.data ?? []) as Brand[]}
          platforms={(platformsRes.data ?? []) as Platform[]}
          schedules={(schedulesRes.data ?? []) as ProgressSchedule[]}
          items={(itemsRes.data ?? []) as ProgressItem[]}
          weekStartsOn={weekStartsOn}
        />
      )}
    </div>
  );
}
