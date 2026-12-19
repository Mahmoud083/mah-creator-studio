import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import type { Brand } from "@/components/dashboard/pipeline/types";
import { ArticleCover } from "@/components/dashboard/reflections/article-cover";
import { ArticleForm } from "@/components/dashboard/reflections/article-form";
import type { ArticleFull } from "@/components/dashboard/reflections/types";
import { createClient } from "@/lib/supabase/server";

export const instant = false;
export const metadata: Metadata = { title: "Edit article" };

export default async function EditArticlePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await connection();
  const supabase = await createClient();

  const [articleRes, brandsRes] = await Promise.all([
    supabase
      .from("articles")
      .select(
        "id, brand_id, slug, title, status, tags, published_at, updated_at, excerpt, body_md, cover_path, seo_title, seo_description",
      )
      .eq("id", id)
      .maybeSingle(),
    supabase.from("brands").select("id, name, accent_color").order("sort_order"),
  ]);

  if (!articleRes.data) notFound();
  const article = articleRes.data as ArticleFull;

  return (
    <div className="space-y-8">
      <div>
        <Link href="/dashboard/reflections" className="text-sm text-muted-foreground hover:text-foreground">
          ← Reflections
        </Link>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight">{article.title}</h1>
      </div>
      {brandsRes.error ? (
        <p role="alert" className="text-sm text-destructive">
          Could not load this article. Please refresh the page.
        </p>
      ) : (
        <>
          <ArticleForm article={article} brands={(brandsRes.data ?? []) as Brand[]} />
          <div className="border-t border-border pt-8">
            <ArticleCover articleId={article.id} coverPath={article.cover_path} />
          </div>
        </>
      )}
    </div>
  );
}
