import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import type { Platform } from "@/components/dashboard/pipeline/types";
import type { BrandOption } from "@/components/dashboard/scripts/ai-prompt-helper";
import { ScriptForm } from "@/components/dashboard/scripts/script-form";
import type { ItemOption } from "@/components/dashboard/scripts/types";
import { createClient } from "@/lib/supabase/server";

export const instant = false;
export const metadata: Metadata = { title: "New script" };

export default async function NewScriptPage() {
  await connection();
  const supabase = await createClient();

  const [brandsRes, platformsRes, itemsRes] = await Promise.all([
    supabase.from("brands").select("id, name, accent_color, description").order("sort_order"),
    supabase.from("platforms").select("id, label").eq("is_enabled", true).order("sort_order"),
    supabase
      .from("content_items")
      .select("id, title")
      .order("created_at", { ascending: false })
      .limit(300),
  ]);

  const failed = brandsRes.error || platformsRes.error || itemsRes.error;

  return (
    <div className="space-y-6">
      <div>
        <Link href="/dashboard/scripts" className="text-sm text-muted-foreground hover:text-foreground">
          ← Scripts
        </Link>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight">New script</h1>
      </div>
      {failed ? (
        <p role="alert" className="text-sm text-destructive">
          Could not load the form. Please refresh the page.
        </p>
      ) : (
        <ScriptForm
          script={null}
          revisions={[]}
          brands={(brandsRes.data ?? []) as BrandOption[]}
          platforms={(platformsRes.data ?? []) as Platform[]}
          items={(itemsRes.data ?? []) as ItemOption[]}
          copy={{}}
        />
      )}
    </div>
  );
}
