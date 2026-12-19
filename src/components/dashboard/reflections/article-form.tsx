"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { Brand } from "@/components/dashboard/pipeline/types";
import { Markdown } from "@/components/public/markdown";
import { deleteArticle, saveArticle } from "@/lib/actions/articles";
import { readingTime } from "@/lib/reading-time";
import type { ArticleFull } from "./types";

const fieldClass =
  "h-9 w-full rounded-lg border border-input bg-transparent px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/50 [&>option]:bg-card";
const areaClass =
  "flex w-full rounded-lg border border-input bg-transparent px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/50";

export function ArticleForm({ article, brands }: { article: ArticleFull | null; brands: Brand[] }) {
  const router = useRouter();
  const [body, setBody] = useState(article?.body_md ?? "");
  const [tab, setTab] = useState<"write" | "preview">("write");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setPending(true);
    setError(null);
    setNotice(null);
    try {
      const result = await saveArticle(article?.id ?? null, fd);
      if (result.error) {
        setError(result.error);
        return;
      }
      if (!article && result.id) {
        router.push(`/dashboard/reflections/${result.id}`);
        return;
      }
      setNotice("Saved.");
    } catch {
      setError("Something went wrong. Check your connection and try again.");
    } finally {
      setPending(false);
    }
  }

  async function onDelete() {
    if (!article) return;
    setPending(true);
    setError(null);
    try {
      const result = await deleteArticle(article.id);
      if (result.error) {
        setError(result.error);
        return;
      }
      router.push("/dashboard/reflections");
    } catch {
      setError("Something went wrong. Check your connection and try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <div className="space-y-2">
        <Label htmlFor="title">Title</Label>
        <Input id="title" name="title" defaultValue={article?.title ?? ""} required maxLength={160} />
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label htmlFor="body_md">Article</Label>
          <div className="flex gap-1" role="group" aria-label="Editor mode">
            <Button type="button" size="sm" variant={tab === "write" ? "default" : "ghost"} aria-pressed={tab === "write"} onClick={() => setTab("write")}>
              Write
            </Button>
            <Button type="button" size="sm" variant={tab === "preview" ? "default" : "ghost"} aria-pressed={tab === "preview"} onClick={() => setTab("preview")}>
              Preview
            </Button>
          </div>
        </div>
        <textarea
          id="body_md"
          name="body_md"
          value={body}
          onChange={(e) => setBody(e.target.value)}
          rows={20}
          maxLength={50000}
          className={`${areaClass} ${tab === "preview" ? "hidden" : ""}`}
        />
        {tab === "preview" && (
          <div className="min-h-64 rounded-lg border border-border p-5 font-serif text-lg">
            {body.trim() ? <Markdown>{body}</Markdown> : <p className="text-muted-foreground">Nothing to preview yet.</p>}
          </div>
        )}
        <p className="text-xs text-muted-foreground">
          Markdown: blank line between paragraphs, ## headings, **bold**, *italic*, - lists, &gt; quotes,
          [links](https://example.com). {body.trim() ? `About ${readingTime(body)} min read.` : ""}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="status">Status</Label>
          <select id="status" name="status" defaultValue={article?.status ?? "draft"} className={fieldClass}>
            <option value="draft">Draft (hidden)</option>
            <option value="published">Published (visible on the site)</option>
          </select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="published_on">Publication date</Label>
          <Input
            id="published_on"
            name="published_on"
            type="date"
            defaultValue={article?.published_at?.slice(0, 10) ?? ""}
          />
          <p className="text-xs text-muted-foreground">
            Used when published. Leave empty for today. It does not schedule anything.
          </p>
        </div>
        <div className="space-y-2">
          <Label htmlFor="brand_id">Brand (optional)</Label>
          <select id="brand_id" name="brand_id" defaultValue={article?.brand_id ?? ""} className={fieldClass}>
            <option value="">No brand (general)</option>
            {brands.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="tags">Tags</Label>
          <Input id="tags" name="tags" defaultValue={article?.tags.join(", ") ?? ""} placeholder="discipline, focus" />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="excerpt">Summary (optional)</Label>
        <textarea id="excerpt" name="excerpt" defaultValue={article?.excerpt ?? ""} rows={2} maxLength={300} className={areaClass} />
        <p className="text-xs text-muted-foreground">Shown on the Reflections list. Up to 300 characters.</p>
      </div>

      <fieldset className="space-y-4 rounded-lg border border-border p-4">
        <legend className="px-1 text-sm font-medium">Search engines (optional)</legend>
        <div className="space-y-2">
          <Label htmlFor="seo_title">SEO title</Label>
          <Input id="seo_title" name="seo_title" defaultValue={article?.seo_title ?? ""} maxLength={70} placeholder="Defaults to the title" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="seo_description">SEO description</Label>
          <textarea
            id="seo_description"
            name="seo_description"
            defaultValue={article?.seo_description ?? ""}
            rows={2}
            maxLength={160}
            className={areaClass}
            placeholder="Defaults to the summary"
          />
        </div>
      </fieldset>

      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      {notice && (
        <p role="status" className="text-sm text-muted-foreground">
          {notice}
        </p>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Button type="submit" disabled={pending}>
            {pending ? "Saving…" : article ? "Save article" : "Create article"}
          </Button>
          {article?.status === "published" && (
            <Link href={`/reflections/${article.slug}`} className="text-sm text-muted-foreground hover:text-foreground">
              View on the site
            </Link>
          )}
        </div>
        {article &&
          (confirmDelete ? (
            <div className="flex items-center gap-2">
              <span className="text-sm text-destructive">Delete this article?</span>
              <Button type="button" variant="destructive" size="sm" disabled={pending} onClick={() => void onDelete()}>
                Yes, delete
              </Button>
              <Button type="button" variant="ghost" size="sm" onClick={() => setConfirmDelete(false)}>
                Keep it
              </Button>
            </div>
          ) : (
            <Button type="button" variant="ghost" size="sm" disabled={pending} onClick={() => setConfirmDelete(true)}>
              Delete
            </Button>
          ))}
      </div>
    </form>
  );
}
