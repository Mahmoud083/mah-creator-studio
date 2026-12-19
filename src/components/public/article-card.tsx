import Link from "next/link";
import type { PublicArticle } from "@/lib/queries/public";
import { formatDate } from "@/lib/format";
import { publicMediaUrl } from "@/lib/supabase/public-url";
import { MediaImage } from "./media-image";

export function ArticleCard({ article }: { article: PublicArticle }) {
  const cover = publicMediaUrl(article.cover_path);
  return (
    <Link
      href={`/reflections/${article.slug}`}
      className="group flex flex-col gap-4 rounded-2xl border border-border bg-card p-4 transition-colors hover:border-foreground/20 sm:flex-row"
    >
      {cover && (
        <MediaImage
          src={cover}
          alt=""
          className="aspect-[16/10] w-full shrink-0 rounded-xl object-cover sm:w-48"
        />
      )}
      <div className="min-w-0 space-y-2">
        <h3 className="text-lg font-semibold leading-snug group-hover:underline group-hover:underline-offset-4">
          {article.title}
        </h3>
        <p className="text-xs text-muted-foreground">
          {article.published_at && formatDate(article.published_at)}
          {article.tags.length > 0 && ` · ${article.tags.map((t) => `#${t}`).join(" ")}`}
        </p>
        {article.excerpt && (
          <p className="line-clamp-3 font-serif text-muted-foreground">{article.excerpt}</p>
        )}
      </div>
    </Link>
  );
}
