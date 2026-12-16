import type { Metadata } from "next";
import { connection } from "next/server";
import { PipelineBoard } from "@/components/dashboard/pipeline/board";
import type { Brand, Item, Platform } from "@/components/dashboard/pipeline/types";
import { createClient } from "@/lib/supabase/server";

export const instant = false;
export const metadata: Metadata = { title: "Pipeline" };

type Row = Omit<Item, "platform_ids"> & { content_item_platforms: { platform_id: string }[] };

export default async function PipelinePage() {
  await connection();
  const supabase = await createClient();

  const [brandsRes, platformsRes, itemsRes] = await Promise.all([
    supabase.from("brands").select("id, name, accent_color").eq("is_active", true).order("sort_order"),
    supabase.from("platforms").select("id, label").eq("is_enabled", true).order("sort_order"),
    supabase
      .from("content_items")
      .select(
        "id, brand_id, title, notes, stage, position, priority, due_date, video_type, is_archived, content_item_platforms(platform_id)",
      ),
  ]);

  const failed = brandsRes.error || platformsRes.error || itemsRes.error;
  const brands = (brandsRes.data ?? []) as Brand[];
  const platforms = (platformsRes.data ?? []) as Platform[];
  const items: Item[] = ((itemsRes.data ?? []) as unknown as Row[]).map(
    ({ content_item_platforms, ...rest }) => ({
      ...rest,
      platform_ids: content_item_platforms.map((p) => p.platform_id),
    }),
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Pipeline</h1>
        <p className="text-sm text-muted-foreground">
          Drag cards between stages, or open one to edit it.
        </p>
      </div>
      {failed ? (
        <p role="alert" className="text-sm text-destructive">
          Could not load the pipeline. Please refresh the page.
        </p>
      ) : (
        <PipelineBoard initialItems={items} brands={brands} platforms={platforms} />
      )}
    </div>
  );
}
