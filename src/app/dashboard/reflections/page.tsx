import type { Metadata } from "next";
import { connection } from "next/server";
import { ReflectionsList } from "@/components/dashboard/reflections/reflections-list";
import type { ArticleRow } from "@/components/dashboard/reflections/types";
import { createClient } from "@/lib/supabase/server";

export const instant = false;
export const metadata: Metadata = { title: "Reflections" };

export default async function ReflectionsDashboardPage() {
  await connection();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("articles")
    .select("id, brand_id, slug, title, status, tags, published_at, updated_at")
    .order("updated_at", { ascending: false });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Reflections</h1>
        <p className="text-sm text-muted-foreground">
          Your personal writing. Drafts stay hidden until you publish them.
        </p>
      </div>
      {error ? (
        <p role="alert" className="text-sm text-destructive">
          Could not load articles. Please refresh the page.
        </p>
      ) : (
        <ReflectionsList articles={(data ?? []) as ArticleRow[]} />
      )}
    </div>
  );
}
