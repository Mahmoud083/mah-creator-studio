import type { Metadata } from "next";
import { connection } from "next/server";
import type { Brand } from "@/components/dashboard/pipeline/types";
import { ProjectsList } from "@/components/dashboard/projects/projects-list";
import type { ProjectRow } from "@/components/dashboard/projects/types";
import { createClient } from "@/lib/supabase/server";

export const instant = false;
export const metadata: Metadata = { title: "Projects" };

export default async function ProjectsPage() {
  await connection();
  const supabase = await createClient();

  const [projectsRes, brandsRes] = await Promise.all([
    supabase
      .from("projects")
      .select("id, brand_id, slug, title, kind, status, is_featured, tags, cover_path, updated_at")
      .order("updated_at", { ascending: false }),
    supabase.from("brands").select("id, name, accent_color").order("sort_order"),
  ]);
  const failed = projectsRes.error || brandsRes.error;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Projects</h1>
        <p className="text-sm text-muted-foreground">
          The work shown in your public portfolio. Drafts stay hidden until you publish them.
        </p>
      </div>
      {failed ? (
        <p role="alert" className="text-sm text-destructive">
          Could not load projects. Please refresh the page.
        </p>
      ) : (
        <ProjectsList
          projects={(projectsRes.data ?? []) as ProjectRow[]}
          brands={(brandsRes.data ?? []) as Brand[]}
        />
      )}
    </div>
  );
}
