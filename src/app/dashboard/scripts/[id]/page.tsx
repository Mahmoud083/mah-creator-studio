import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import type { Platform } from "@/components/dashboard/pipeline/types";
import type { BrandOption } from "@/components/dashboard/scripts/ai-prompt-helper";
import { ScriptForm } from "@/components/dashboard/scripts/script-form";
import type {
  CopyMap,
  ItemOption,
  Revision,
  ScriptFull,
} from "@/components/dashboard/scripts/types";
import { createClient } from "@/lib/supabase/server";

export const instant = false;
export const metadata: Metadata = { title: "Edit script" };

export default async function EditScriptPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await connection();
  const supabase = await createClient();

  const [scriptRes, revisionsRes, copyRes, brandsRes, platformsRes, itemsRes] = await Promise.all([
    supabase
      .from("scripts")
      .select(
        "id, title, brand_id, content_item_id, video_type, status, estimated_duration_sec, tags, is_archived",
      )
      .eq("id", id)
      .maybeSingle(),
    supabase
      .from("script_revisions")
      .select("id, revision_number, hook, body, closing, cta, filming_notes, caption, hashtags, created_at")
      .eq("script_id", id)
      .order("revision_number", { ascending: false }),
    supabase.from("script_platform_copy").select("platform_id, title, description").eq("script_id", id),
    supabase.from("brands").select("id, name, accent_color, description").order("sort_order"),
    supabase.from("platforms").select("id, label").eq("is_enabled", true).order("sort_order"),
    supabase
      .from("content_items")
      .select("id, title")
      .order("created_at", { ascending: false })
      .limit(300),
  ]);

  if (!scriptRes.data) notFound();
  const script = scriptRes.data as ScriptFull;

  const failed =
    revisionsRes.error || copyRes.error || brandsRes.error || platformsRes.error || itemsRes.error;

  const copy: CopyMap = {};
  for (const row of (copyRes.data ?? []) as {
    platform_id: string;
    title: string | null;
    description: string | null;
  }[]) {
    copy[row.platform_id] = { title: row.title, description: row.description };
  }

  return (
    <div className="space-y-6">
      <div>
        <Link href="/dashboard/scripts" className="text-sm text-muted-foreground hover:text-foreground">
          ← Scripts
        </Link>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight">{script.title}</h1>
      </div>
      {failed ? (
        <p role="alert" className="text-sm text-destructive">
          Could not load this script. Please refresh the page.
        </p>
      ) : (
        <ScriptForm
          script={script}
          revisions={(revisionsRes.data ?? []) as Revision[]}
          brands={(brandsRes.data ?? []) as BrandOption[]}
          platforms={(platformsRes.data ?? []) as Platform[]}
          items={(itemsRes.data ?? []) as ItemOption[]}
          copy={copy}
        />
      )}
    </div>
  );
}
