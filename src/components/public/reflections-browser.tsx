"use client";

import { useState } from "react";
import type { PublicArticle } from "@/lib/queries/public";
import { ArticleCard } from "./article-card";

const filterClass =
  "h-9 rounded-lg border border-input bg-transparent px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/50 [&>option]:bg-card";

export function ReflectionsBrowser({ articles }: { articles: PublicArticle[] }) {
  const [tag, setTag] = useState("all");
  const allTags = [...new Set(articles.flatMap((a) => a.tags))].sort();
  const shown = tag === "all" ? articles : articles.filter((a) => a.tags.includes(tag));

  return (
    <div className="space-y-6">
      {allTags.length > 0 && (
        <select aria-label="Filter by tag" value={tag} onChange={(e) => setTag(e.target.value)} className={filterClass}>
          <option value="all">All tags</option>
          {allTags.map((t) => (
            <option key={t} value={t}>
              #{t}
            </option>
          ))}
        </select>
      )}
      {articles.length === 0 ? (
        <p className="text-muted-foreground">Nothing has been published yet.</p>
      ) : shown.length === 0 ? (
        <p className="text-muted-foreground">No reflections with that tag.</p>
      ) : (
        <ul className="space-y-4">
          {shown.map((a) => (
            <li key={a.id}>
              <ArticleCard article={a} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
