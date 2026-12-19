"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { MediaImage } from "@/components/public/media-image";
import { removeArticleCover, setArticleCover } from "@/lib/actions/articles";
import { createClient } from "@/lib/supabase/client";
import { publicMediaUrl } from "@/lib/supabase/public-url";

const ALLOWED: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
  "image/avif": "avif",
};
const MAX_BYTES = 5 * 1024 * 1024;

export function ArticleCover({ articleId, coverPath }: { articleId: string; coverPath: string | null }) {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const cover = publicMediaUrl(coverPath);

  async function onFile(file: File) {
    if (!ALLOWED[file.type]) {
      setError("Use a JPG, PNG, WebP, GIF or AVIF image.");
      return;
    }
    if (file.size > MAX_BYTES) {
      setError("Image must be 5 MB or smaller.");
      return;
    }
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      const path = `articles/${articleId}/cover-${Date.now()}.${ALLOWED[file.type]}`;
      const { error: uploadError } = await createClient()
        .storage.from("public-media")
        .upload(path, file, { contentType: file.type, cacheControl: "31536000" });
      if (uploadError) {
        setError("Upload failed. Check your connection and try again.");
        return;
      }
      const result = await setArticleCover(articleId, path);
      if (result.error) setError(result.error);
      else {
        setNotice("Cover updated.");
        router.refresh();
      }
    } catch {
      setError("Something went wrong. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  async function onRemove() {
    setBusy(true);
    setError(null);
    try {
      const result = await removeArticleCover(articleId);
      if (result.error) setError(result.error);
      else {
        setNotice("Cover removed.");
        router.refresh();
      }
    } catch {
      setError("Something went wrong. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="space-y-3">
      <h2 className="text-base font-semibold">Cover image</h2>
      {cover ? (
        <MediaImage src={cover} alt="Current cover" className="aspect-[16/10] w-full max-w-sm rounded-xl border border-border object-cover" />
      ) : (
        <p className="text-sm text-muted-foreground">No cover yet. JPG, PNG, WebP, GIF or AVIF, up to 5 MB.</p>
      )}
      <input
        ref={input}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
        className="sr-only"
        aria-label="Choose cover image"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) void onFile(file);
          e.target.value = "";
        }}
      />
      <div className="flex gap-2">
        <Button type="button" variant="outline" size="sm" disabled={busy} onClick={() => input.current?.click()}>
          {busy ? "Working…" : cover ? "Replace cover" : "Upload cover"}
        </Button>
        {cover && (
          <Button type="button" variant="ghost" size="sm" disabled={busy} onClick={() => void onRemove()}>
            Remove cover
          </Button>
        )}
      </div>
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
    </section>
  );
}
