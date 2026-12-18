import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import type { Brand } from "@/components/dashboard/pipeline/types";
import { ProjectForm } from "@/components/dashboard/projects/project-form";
import { ProjectMedia } from "@/components/dashboard/projects/project-media";
import type { ProjectFull, ProjectImage } from "@/components/dashboard/projects/types";
import { createClient } from "@/lib/supabase/server";

export const instant = false;
export const metadata: Metadata = { title: "Edit project" };

export default async function EditProjectPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await connection();
  const supabase = await createClient();

  const [projectRes, imagesRes, brandsRes] = await Promise.all([
    supabase
      .from("projects")
      .select("id, brand_id, slug, title, kind, status, is_featured, tags, cover_path, updated_at, description, video_url")
      .eq("id", id)
      .maybeSingle(),
    supabase
      .from("project_images")
      .select("id, path, alt_text, position")
      .eq("project_id", id)
      .order("position")
      .order("created_at"),
    supabase.from("brands").select("id, name, accent_color").order("sort_order"),
  ]);

  if (!projectRes.data) notFound();
  const project = projectRes.data as ProjectFull;
  const failed = imagesRes.error || brandsRes.error;

  return (
    <div className="space-y-8">
      <div>
        <Link href="/dashboard/projects" className="text-sm text-muted-foreground hover:text-foreground">
          ← Projects
        </Link>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight">{project.title}</h1>
      </div>
      {failed ? (
        <p role="alert" className="text-sm text-destructive">
          Could not load this project. Please refresh the page.
        </p>
      ) : (
        <>
          <ProjectForm project={project} brands={(brandsRes.data ?? []) as Brand[]} />
          <div className="border-t border-border pt-8">
            <ProjectMedia
              projectId={project.id}
              coverPath={project.cover_path}
              images={(imagesRes.data ?? []) as ProjectImage[]}
            />
          </div>
        </>
      )}
    </div>
  );
}
