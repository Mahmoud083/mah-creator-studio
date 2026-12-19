"use client";

import { useState } from "react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { ArticleRow } from "./types";

const filterClass =
  "h-9 rounded-lg border border-input bg-transparent px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/50 [&>option]:bg-card";

export function ReflectionsList({ articles }: { articles: ArticleRow[] }) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const needle = query.trim().toLowerCase();

  const shown = articles.filter(
    (a) =>
      (status === "all" || a.status === status) &&
      (!needle || a.title.toLowerCase().includes(needle) || a.tags.some((t) => t.includes(needle))),
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <Input
          type="search"
          aria-label="Search articles"
          placeholder="Search title or tag"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="max-w-64"
        />
        <select aria-label="Filter by status" value={status} onChange={(e) => setStatus(e.target.value)} className={filterClass}>
          <option value="all">All statuses</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
        </select>
        <Link href="/dashboard/reflections/new" className={cn(buttonVariants(), "ml-auto")}>
          New article
        </Link>
      </div>

      {articles.length === 0 && (
        <p className="text-sm text-muted-foreground">No articles yet. Click New article to write your first one.</p>
      )}
      {articles.length > 0 && shown.length === 0 && (
        <p className="text-sm text-muted-foreground">No articles match these filters.</p>
      )}

      <ul className="space-y-2">
        {shown.map((a) => (
          <li key={a.id}>
            <Link
              href={`/dashboard/reflections/${a.id}`}
              className="flex items-center justify-between gap-4 rounded-xl border border-border bg-card px-4 py-3 transition-colors hover:bg-accent/40"
            >
              <span className="min-w-0 truncate font-medium">{a.title}</span>
              <span className="shrink-0 text-xs text-muted-foreground">
                {a.status === "published" ? "Published" : "Draft"}
                {a.published_at && a.status === "published" && ` · ${formatDate(a.published_at)}`}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
