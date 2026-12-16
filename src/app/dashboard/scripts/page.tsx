import type { Metadata } from "next";
import { connection } from "next/server";
import type { Brand } from "@/components/dashboard/pipeline/types";
import { ScriptList } from "@/components/dashboard/scripts/script-list";
import type { ScriptRow } from "@/components/dashboard/scripts/types";
import { createClient } from "@/lib/supabase/server";

export const instant = false;
export const metadata: Metadata = { title: "Scripts" };

type Row = Omit<ScriptRow, "hook"> & { script_revisions: { hook: string | null }[] };

export default async function ScriptsPage() {
  await connection();
  const supabase = await createClient();

  const [scriptsRes, brandsRes] = await Promise.all([
    supabase
      .from("scripts")
      .select(
        "id, title, brand_id, status, video_type, tags, is_archived, updated_at, estimated_duration_sec, script_revisions(hook, revision_number)",
      )
      .order("updated_at", { ascending: false })
      .order("revision_number", { referencedTable: "script_revisions", ascending: false })
      .limit(1, { referencedTable: "script_revisions" }),
    supabase.from("brands").select("id, name, accent_color").order("sort_order"),
  ]);

  const failed = scriptsRes.error || brandsRes.error;
  const brands = (brandsRes.data ?? []) as Brand[];
  const scripts: ScriptRow[] = ((scriptsRes.data ?? []) as unknown as Row[]).map(
    ({ script_revisions, ...rest }) => ({ ...rest, hook: script_revisions[0]?.hook ?? null }),
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Scripts</h1>
        <p className="text-sm text-muted-foreground">
          Write, revise and organize your scripts. Search covers titles, tags and hooks.
        </p>
      </div>
      {failed ? (
        <p role="alert" className="text-sm text-destructive">
          Could not load scripts. Please refresh the page.
        </p>
      ) : (
        <ScriptList scripts={scripts} brands={brands} />
      )}
    </div>
  );
}
