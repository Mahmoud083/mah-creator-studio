import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import type { Brand } from "@/components/dashboard/pipeline/types";
import { ProjectForm } from "@/components/dashboard/projects/project-form";
import { createClient } from "@/lib/supabase/server";

export const instant = false;
export const metadata: Metadata = { title: "New project" };

export default async function NewProjectPage() {
  await connection();
  const supabase = await createClient();
  const { data, error } = await supabase.from("brands").select("id, name, accent_color").order("sort_order");

  return (
    <div className="space-y-6">
      <div>
        <Link href="/dashboard/projects" className="text-sm text-muted-foreground hover:text-foreground">
          ← Projects
        </Link>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight">New project</h1>
        <p className="text-sm text-muted-foreground">
          Save the project first, then you can add a cover image and gallery.
        </p>
      </div>
      {error ? (
        <p role="alert" className="text-sm text-destructive">
          Could not load the form. Please refresh the page.
        </p>
      ) : (
        <ProjectForm project={null} brands={(data ?? []) as Brand[]} />
      )}
    </div>
  );
}
