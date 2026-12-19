"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireOwner } from "@/lib/auth/require-owner";
import { slugify } from "@/lib/slug";
import { articleSchema } from "@/lib/validators/article";

export type ActionResult = { ok?: boolean; error?: string; id?: string };

const idSchema = z.string().uuid();
const str = (fd: FormData, key: string) => String(fd.get(key) ?? "");
const BUCKET = "public-media";

function revalidate() {
  revalidatePath("/dashboard/reflections");
  revalidatePath("/", "layout");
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

export async function saveArticle(id: string | null, fd: FormData): Promise<ActionResult> {
  const { supabase } = await requireOwner();
  if (id !== null && !idSchema.safeParse(id).success) return { error: "Invalid article." };

  const parsed = articleSchema.safeParse({
    title: str(fd, "title"),
    brand_id: str(fd, "brand_id") || null,
    status: str(fd, "status") || "draft",
    tags: parseTags(str(fd, "tags")),
    excerpt: str(fd, "excerpt"),
    body_md: str(fd, "body_md"),
    seo_title: str(fd, "seo_title"),
    seo_description: str(fd, "seo_description"),
    published_on: str(fd, "published_on") || null,
  });
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const { published_on, ...data } = parsed.data;

  // Noon UTC keeps the calendar date the same in every timezone.
  const chosen = published_on ? `${published_on}T12:00:00Z` : null;

  if (id === null) {
    const base = slugify(data.title, "article");
    for (let attempt = 0; attempt < 5; attempt++) {
      const slug = attempt === 0 ? base : `${base}-${crypto.randomUUID().slice(0, 6)}`;
      const { data: created, error } = await supabase
        .from("articles")
        .insert({
          ...data,
          slug,
          published_at: data.status === "published" ? (chosen ?? new Date().toISOString()) : null,
        })
        .select("id")
        .single();
      if (!error && created) {
        revalidate();
        return { ok: true, id: (created as { id: string }).id };
      }
      if (error?.code !== "23505") return { error: "Could not create the article. Please try again." };
    }
    return { error: "Could not create a unique address for this article. Try a different title." };
  }

  const { data: current } = await supabase
    .from("articles")
    .select("published_at")
    .eq("id", id)
    .maybeSingle();
  if (!current) return { error: "Article not found." };
  const previous = (current as { published_at: string | null }).published_at;
  const published_at =
    data.status === "published" ? (chosen ?? previous ?? new Date().toISOString()) : previous;

  const { error } = await supabase
    .from("articles")
    .update({ ...data, published_at })
    .eq("id", id);
  if (error) return { error: "Could not save the article. Please try again." };

  revalidate();
  return { ok: true, id };
}

export async function deleteArticle(id: string): Promise<ActionResult> {
  const { supabase } = await requireOwner();
  if (!idSchema.safeParse(id).success) return { error: "Invalid article." };

  const { data } = await supabase.from("articles").select("cover_path").eq("id", id).maybeSingle();
  const { error } = await supabase.from("articles").delete().eq("id", id);
  if (error) return { error: "Could not delete the article. Please try again." };

  const cover = (data as { cover_path: string | null } | null)?.cover_path;
  if (cover) await supabase.storage.from(BUCKET).remove([cover]);

  revalidate();
  return { ok: true };
}

export async function setArticleCover(articleId: string, path: string): Promise<ActionResult> {
  const { supabase } = await requireOwner();
  if (!idSchema.safeParse(articleId).success) return { error: "Invalid article." };
  const re = new RegExp(`^articles/${articleId}/cover-\\d+\\.(?:jpg|png|webp|gif|avif)$`);
  if (!re.test(path)) return { error: "Invalid file path." };

  const { data } = await supabase.from("articles").select("cover_path").eq("id", articleId).maybeSingle();
  if (!data) return { error: "Article not found." };
  const previous = (data as { cover_path: string | null }).cover_path;

  const { error } = await supabase.from("articles").update({ cover_path: path }).eq("id", articleId);
  if (error) return { error: "Could not save the cover image." };
  if (previous && previous !== path) await supabase.storage.from(BUCKET).remove([previous]);

  revalidate();
  return { ok: true };
}

export async function removeArticleCover(articleId: string): Promise<ActionResult> {
  const { supabase } = await requireOwner();
  if (!idSchema.safeParse(articleId).success) return { error: "Invalid article." };

  const { data } = await supabase.from("articles").select("cover_path").eq("id", articleId).maybeSingle();
  const previous = (data as { cover_path: string | null } | null)?.cover_path;

  const { error } = await supabase.from("articles").update({ cover_path: null }).eq("id", articleId);
  if (error) return { error: "Could not remove the cover image." };
  if (previous) await supabase.storage.from(BUCKET).remove([previous]);

  revalidate();
  return { ok: true };
}
