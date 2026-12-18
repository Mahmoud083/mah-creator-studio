"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireOwner } from "@/lib/auth/require-owner";
import { slugify } from "@/lib/slug";
import { projectSchema } from "@/lib/validators/project";

export type ActionResult = { ok?: boolean; error?: string; id?: string };

const idSchema = z.string().uuid();
const str = (fd: FormData, key: string) => String(fd.get(key) ?? "");
const BUCKET = "public-media";

function revalidate() {
  revalidatePath("/dashboard/projects");
  revalidatePath("/", "layout");
}

/** Only paths the browser could legitimately have created for this project are accepted. */
function validPath(projectId: string, kind: "cover" | "img", path: string) {
  const re = new RegExp(`^projects/${projectId}/${kind}-\\d+(?:-[a-z0-9]+)?\\.(?:jpg|png|webp|gif|avif)$`);
  return re.test(path);
}

function parseTags(raw: string) {
  return [
    ...new Set(
      raw
        .split(",")
        .map((t) => t.trim().toLowerCase().replace(/^#/, ""))
        .filter(Boolean),
    ),
  ];
}

export async function saveProject(id: string | null, fd: FormData): Promise<ActionResult> {
  const { supabase } = await requireOwner();
  if (id !== null && !idSchema.safeParse(id).success) return { error: "Invalid project." };

  const parsed = projectSchema.safeParse({
    title: str(fd, "title"),
    brand_id: str(fd, "brand_id"),
    kind: str(fd, "kind") || "artwork",
    status: str(fd, "status") || "draft",
    is_featured: fd.get("is_featured") === "on",
    tags: parseTags(str(fd, "tags")),
    video_url: str(fd, "video_url"),
    description: str(fd, "description"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const data = parsed.data;

  if (id === null) {
    const base = slugify(data.title);
    for (let attempt = 0; attempt < 5; attempt++) {
      const slug = attempt === 0 ? base : `${base}-${crypto.randomUUID().slice(0, 6)}`;
      const { data: created, error } = await supabase
        .from("projects")
        .insert({
          ...data,
          slug,
          published_at: data.status === "published" ? new Date().toISOString() : null,
        })
        .select("id")
        .single();
      if (!error && created) {
        revalidate();
        return { ok: true, id: (created as { id: string }).id };
      }
      if (error?.code !== "23505") return { error: "Could not create the project. Please try again." };
    }
    return { error: "Could not create a unique address for this project. Try a different title." };
  }

  const { data: current } = await supabase
    .from("projects")
    .select("published_at")
    .eq("id", id)
    .maybeSingle();
  if (!current) return { error: "Project not found." };
  const previous = (current as { published_at: string | null }).published_at;
  const published_at =
    data.status === "published" ? (previous ?? new Date().toISOString()) : previous;

  const { error } = await supabase
    .from("projects")
    .update({ ...data, published_at })
    .eq("id", id);
  if (error) return { error: "Could not save the project. Please try again." };

  revalidate();
  return { ok: true, id };
}

export async function deleteProject(id: string): Promise<ActionResult> {
  const { supabase } = await requireOwner();
  if (!idSchema.safeParse(id).success) return { error: "Invalid project." };

  const { data: project } = await supabase
    .from("projects")
    .select("cover_path")
    .eq("id", id)
    .maybeSingle();
  const { data: images } = await supabase.from("project_images").select("path").eq("project_id", id);

  const { error } = await supabase.from("projects").delete().eq("id", id);
  if (error) return { error: "Could not delete the project. Please try again." };

  const paths = [
    (project as { cover_path: string | null } | null)?.cover_path,
    ...((images ?? []) as { path: string }[]).map((i) => i.path),
  ].filter((p): p is string => Boolean(p));
  if (paths.length > 0) await supabase.storage.from(BUCKET).remove(paths);

  revalidate();
  return { ok: true };
}

export async function setProjectCover(projectId: string, path: string): Promise<ActionResult> {
  const { supabase } = await requireOwner();
  if (!idSchema.safeParse(projectId).success) return { error: "Invalid project." };
  if (!validPath(projectId, "cover", path)) return { error: "Invalid file path." };

  const { data } = await supabase
    .from("projects")
    .select("cover_path")
    .eq("id", projectId)
    .maybeSingle();
  if (!data) return { error: "Project not found." };
  const previous = (data as { cover_path: string | null }).cover_path;

  const { error } = await supabase.from("projects").update({ cover_path: path }).eq("id", projectId);
  if (error) return { error: "Could not save the cover image." };
  if (previous && previous !== path) await supabase.storage.from(BUCKET).remove([previous]);

  revalidate();
  return { ok: true };
}

export async function removeProjectCover(projectId: string): Promise<ActionResult> {
  const { supabase } = await requireOwner();
  if (!idSchema.safeParse(projectId).success) return { error: "Invalid project." };

  const { data } = await supabase
    .from("projects")
    .select("cover_path")
    .eq("id", projectId)
    .maybeSingle();
  const previous = (data as { cover_path: string | null } | null)?.cover_path;

  const { error } = await supabase.from("projects").update({ cover_path: null }).eq("id", projectId);
  if (error) return { error: "Could not remove the cover image." };
  if (previous) await supabase.storage.from(BUCKET).remove([previous]);

  revalidate();
  return { ok: true };
}

export async function addProjectImage(projectId: string, path: string): Promise<ActionResult> {
  const { supabase } = await requireOwner();
  if (!idSchema.safeParse(projectId).success) return { error: "Invalid project." };
  if (!validPath(projectId, "img", path)) return { error: "Invalid file path." };

  const { data: last } = await supabase
    .from("project_images")
    .select("position")
    .eq("project_id", projectId)
    .order("position", { ascending: false })
    .limit(1)
    .maybeSingle();
  const position = ((last as { position: number } | null)?.position ?? 0) + 1;

  const { error } = await supabase
    .from("project_images")
    .insert({ project_id: projectId, path, position });
  if (error) return { error: "Could not save the image." };

  revalidate();
  return { ok: true };
}

export async function updateProjectImageAlt(imageId: string, alt: string): Promise<ActionResult> {
  const { supabase } = await requireOwner();
  if (!idSchema.safeParse(imageId).success) return { error: "Invalid image." };
  const text = alt.trim();
  if (text.length > 200) return { error: "Description must be 200 characters or fewer." };

  const { error } = await supabase
    .from("project_images")
    .update({ alt_text: text || null })
    .eq("id", imageId);
  if (error) return { error: "Could not save the description." };

  revalidate();
  return { ok: true };
}

export async function removeProjectImage(imageId: string): Promise<ActionResult> {
  const { supabase } = await requireOwner();
  if (!idSchema.safeParse(imageId).success) return { error: "Invalid image." };

  const { data } = await supabase.from("project_images").select("path").eq("id", imageId).maybeSingle();
  if (!data) return { error: "Image not found." };

  const { error } = await supabase.from("project_images").delete().eq("id", imageId);
  if (error) return { error: "Could not remove the image." };
  await supabase.storage.from(BUCKET).remove([(data as { path: string }).path]);

  revalidate();
  return { ok: true };
}

export async function moveProjectImage(
  imageId: string,
  direction: "earlier" | "later",
): Promise<ActionResult> {
  const { supabase } = await requireOwner();
  if (!idSchema.safeParse(imageId).success) return { error: "Invalid image." };

  const { data: image } = await supabase
    .from("project_images")
    .select("project_id")
    .eq("id", imageId)
    .maybeSingle();
  if (!image) return { error: "Image not found." };

  const { data } = await supabase
    .from("project_images")
    .select("id")
    .eq("project_id", (image as { project_id: string }).project_id)
    .order("position")
    .order("created_at");
  const order = ((data ?? []) as { id: string }[]).map((i) => i.id);

  const index = order.indexOf(imageId);
  const target = direction === "earlier" ? index - 1 : index + 1;
  if (index < 0 || target < 0 || target >= order.length) return { ok: true };

  // Rewrite the whole order (1, 2, 3, ...) so ties in the old positions can never cause trouble.
  [order[index], order[target]] = [order[target], order[index]];
  for (let i = 0; i < order.length; i++) {
    const { error } = await supabase
      .from("project_images")
      .update({ position: i + 1 })
      .eq("id", order[i]);
    if (error) return { error: "Could not reorder the images." };
  }

  revalidate();
  return { ok: true };
}
