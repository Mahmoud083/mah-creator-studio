import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Markdown } from "@/components/public/markdown";
import { MediaImage } from "@/components/public/media-image";
import { formatDate } from "@/lib/format";
import { getArticleBySlug } from "@/lib/queries/public";
import { readingTime } from "@/lib/reading-time";
import { createPublicClient } from "@/lib/supabase/public";
import { publicMediaUrl } from "@/lib/supabase/public-url";

export const instant = false;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  if (!/^[a-z0-9-]+$/.test(slug)) return { title: "Reflection" };
  await connection();
  const { article } = await getArticleBySlug(createPublicClient(), slug);
  if (!article) return { title: "Reflection" };

  const description = article.seo_description || article.excerpt || undefined;
  return {
    title: article.seo_title || article.title,
    description,
    openGraph: {
      type: "article",
      title: article.seo_title || article.title,
      description,
      publishedTime: article.published_at ?? undefined,
      tags: article.tags,
    },
  };
}

export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!/^[a-z0-9-]+$/.test(slug)) notFound();
  await connection();

  const { article } = await getArticleBySlug(createPublicClient(), slug);
  if (!article) notFound();
  const cover = publicMediaUrl(article.cover_path);

  return (
    <article className="mx-auto max-w-2xl space-y-8">
      <Link href="/reflections" className="text-sm text-muted-foreground hover:text-foreground">
        ← Reflections
      </Link>

      <header className="space-y-3">
        <h1 className="text-4xl font-semibold leading-tight tracking-tight">{article.title}</h1>
        <p className="text-sm text-muted-foreground">
          {article.published_at && `${formatDate(article.published_at)} · `}
          {readingTime(article.body_md)} min read
        </p>
        {article.tags.length > 0 && (
          <p className="text-sm text-muted-foreground">{article.tags.map((t) => `#${t}`).join(" ")}</p>
        )}
      </header>

      {cover && (
        <MediaImage src={cover} alt="" className="w-full rounded-2xl border border-border object-cover" />
      )}

      <div className="font-serif text-lg">
        <Markdown>{article.body_md}</Markdown>
      </div>
    </article>
  );
}
