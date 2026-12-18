"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MediaImage } from "@/components/public/media-image";
import {
  addProjectImage,
  moveProjectImage,
  removeProjectCover,
  removeProjectImage,
  setProjectCover,
  updateProjectImageAlt,
  type ActionResult,
} from "@/lib/actions/projects";
import { createClient } from "@/lib/supabase/client";
import { publicMediaUrl } from "@/lib/supabase/public-url";
import type { ProjectImage } from "./types";

const ALLOWED: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
  "image/avif": "avif",
};
const MAX_BYTES = 5 * 1024 * 1024;
const ACCEPT = "image/jpeg,image/png,image/webp,image/gif,image/avif";

function checkFile(file: File): string | null {
  if (!ALLOWED[file.type]) return `${file.name}: use a JPG, PNG, WebP, GIF or AVIF image.`;
  if (file.size > MAX_BYTES) return `${file.name}: image must be 5 MB or smaller.`;
  return null;
}

async function uploadFile(path: string, file: File) {
  const { error } = await createClient()
    .storage.from("public-media")
    .upload(path, file, { contentType: file.type, cacheControl: "31536000" });
  return !error;
}

function GalleryItem({
  image,
  index,
  count,
  disabled,
  onChanged,
  onError,
}: {
  image: ProjectImage;
  index: number;
  count: number;
  disabled: boolean;
  onChanged: () => void;
  onError: (message: string) => void;
}) {
  const [alt, setAlt] = useState(image.alt_text ?? "");
  const [busy, setBusy] = useState(false);
  const [confirmRemove, setConfirmRemove] = useState(false);
  const src = publicMediaUrl(image.path);

  async function run(fn: () => Promise<ActionResult>) {
    setBusy(true);
    try {
      const result = await fn();
      if (result.error) onError(result.error);
      else onChanged();
    } catch {
      onError("Something went wrong. Check your connection and try again.");
    } finally {
      setBusy(false);
      setConfirmRemove(false);
    }
  }

  const off = busy || disabled;
  return (
    <li className="space-y-2 rounded-xl border border-border p-3">
      {src && <MediaImage src={src} alt={image.alt_text ?? ""} className="aspect-[4/3] w-full rounded-lg object-cover" />}
      <label className="block space-y-1 text-xs text-muted-foreground">
        Description for screen readers
        <Input value={alt} onChange={(e) => setAlt(e.target.value)} maxLength={200} />
      </label>
      <div className="flex flex-wrap items-center gap-1">
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={off || alt.trim() === (image.alt_text ?? "")}
          onClick={() => void run(() => updateProjectImageAlt(image.id, alt))}
        >
          Save description
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          disabled={off || index === 0}
          onClick={() => void run(() => moveProjectImage(image.id, "earlier"))}
        >
          Move earlier
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          disabled={off || index === count - 1}
          onClick={() => void run(() => moveProjectImage(image.id, "later"))}
        >
          Move later
        </Button>
        {confirmRemove ? (
          <>
            <Button type="button" variant="destructive" size="sm" disabled={off} onClick={() => void run(() => removeProjectImage(image.id))}>
              Yes, remove
            </Button>
            <Button type="button" variant="ghost" size="sm" onClick={() => setConfirmRemove(false)}>
              Keep it
            </Button>
          </>
        ) : (
          <Button type="button" variant="ghost" size="sm" disabled={off} onClick={() => setConfirmRemove(true)}>
            Remove
          </Button>
        )}
      </div>
    </li>
  );
}

export function ProjectMedia({
  projectId,
  coverPath,
  images,
}: {
  projectId: string;
  coverPath: string | null;
  images: ProjectImage[];
}) {
  const router = useRouter();
  const coverInput = useRef<HTMLInputElement>(null);
  const galleryInput = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const cover = publicMediaUrl(coverPath);

  function changed() {
    setError(null);
    router.refresh();
  }

  async function onCover(file: File) {
    const problem = checkFile(file);
    if (problem) {
      setError(problem);
      return;
    }
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      const path = `projects/${projectId}/cover-${Date.now()}.${ALLOWED[file.type]}`;
      if (!(await uploadFile(path, file))) {
        setError("Upload failed. Check your connection and try again.");
        return;
      }
      const result = await setProjectCover(projectId, path);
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

  async function onRemoveCover() {
    setBusy(true);
    setError(null);
    try {
      const result = await removeProjectCover(projectId);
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

  async function onGallery(files: File[]) {
    setBusy(true);
    setError(null);
    setNotice(null);
    const problems: string[] = [];
    let added = 0;
    try {
      for (const file of files) {
        const problem = checkFile(file);
        if (problem) {
          problems.push(problem);
          continue;
        }
        const path = `projects/${projectId}/img-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ALLOWED[file.type]}`;
        if (!(await uploadFile(path, file))) {
          problems.push(`${file.name}: upload failed.`);
          continue;
        }
        const result = await addProjectImage(projectId, path);
        if (result.error) problems.push(`${file.name}: ${result.error}`);
        else added++;
      }
    } catch {
      problems.push("Something went wrong. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
    if (added > 0) setNotice(`Added ${added} ${added === 1 ? "image" : "images"}.`);
    if (problems.length > 0) setError(problems.join(" "));
    router.refresh();
  }

  return (
    <div className="space-y-8">
      <section className="space-y-3">
        <h2 className="text-base font-semibold">Cover image</h2>
        {cover ? (
          <MediaImage src={cover} alt="Current cover" className="aspect-[4/3] w-full max-w-sm rounded-xl border border-border object-cover" />
        ) : (
          <p className="text-sm text-muted-foreground">No cover yet. It is shown on cards and at the top of the project.</p>
        )}
        <input
          ref={coverInput}
          type="file"
          accept={ACCEPT}
          className="sr-only"
          aria-label="Choose cover image"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) void onCover(file);
            e.target.value = "";
          }}
        />
        <div className="flex gap-2">
          <Button type="button" variant="outline" size="sm" disabled={busy} onClick={() => coverInput.current?.click()}>
            {busy ? "Working…" : cover ? "Replace cover" : "Upload cover"}
          </Button>
          {cover && (
            <Button type="button" variant="ghost" size="sm" disabled={busy} onClick={() => void onRemoveCover()}>
              Remove cover
            </Button>
          )}
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-semibold">Gallery</h2>
        <p className="text-sm text-muted-foreground">
          Images appear on the project page in this order. JPG, PNG, WebP, GIF or AVIF, up to 5 MB each.
          Images are stored in the public bucket, so anyone with the link can open them, even while the
          project is a draft.
        </p>
        {images.length === 0 ? (
          <p className="text-sm text-muted-foreground">No gallery images yet.</p>
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2">
            {images.map((img, i) => (
              <GalleryItem
                key={`${img.id}-${img.alt_text ?? ""}`}
                image={img}
                index={i}
                count={images.length}
                disabled={busy}
                onChanged={changed}
                onError={setError}
              />
            ))}
          </ul>
        )}
        <input
          ref={galleryInput}
          type="file"
          accept={ACCEPT}
          multiple
          className="sr-only"
          aria-label="Choose gallery images"
          onChange={(e) => {
            const files = Array.from(e.target.files ?? []);
            if (files.length > 0) void onGallery(files);
            e.target.value = "";
          }}
        />
        <Button type="button" variant="outline" size="sm" disabled={busy} onClick={() => galleryInput.current?.click()}>
          {busy ? "Uploading…" : "Add images"}
        </Button>
      </section>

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
    </div>
  );
}
