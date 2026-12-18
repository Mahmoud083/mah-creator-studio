"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { Brand } from "@/components/dashboard/pipeline/types";
import { deleteProject, saveProject } from "@/lib/actions/projects";
import { PROJECT_KINDS } from "@/lib/constants/projects";
import type { ProjectFull } from "./types";

const fieldClass =
  "h-9 w-full rounded-lg border border-input bg-transparent px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/50 [&>option]:bg-card";
const areaClass =
  "flex w-full rounded-lg border border-input bg-transparent px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/50";

export function ProjectForm({ project, brands }: { project: ProjectFull | null; brands: Brand[] }) {
  const router = useRouter();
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
      const result = await saveProject(project?.id ?? null, fd);
      if (result.error) {
        setError(result.error);
        return;
      }
      if (!project && result.id) {
        router.push(`/dashboard/projects/${result.id}`);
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
    if (!project) return;
    setPending(true);
    setError(null);
    try {
      const result = await deleteProject(project.id);
      if (result.error) {
        setError(result.error);
        return;
      }
      router.push("/dashboard/projects");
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
        <Input id="title" name="title" defaultValue={project?.title ?? ""} required maxLength={120} />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="brand_id">Brand</Label>
          <select
            id="brand_id"
            name="brand_id"
            defaultValue={project?.brand_id ?? brands[0]?.id ?? ""}
            required
            className={fieldClass}
          >
            {brands.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="kind">Type</Label>
          <select id="kind" name="kind" defaultValue={project?.kind ?? "artwork"} className={fieldClass}>
            {PROJECT_KINDS.map((k) => (
              <option key={k.key} value={k.key}>
                {k.label}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="status">Status</Label>
          <select id="status" name="status" defaultValue={project?.status ?? "draft"} className={fieldClass}>
            <option value="draft">Draft (hidden)</option>
            <option value="published">Published (visible on the site)</option>
          </select>
        </div>
        <div className="flex items-end pb-2">
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              name="is_featured"
              defaultChecked={project?.is_featured ?? false}
              className="size-4"
            />
            Featured (shown first on the home page)
          </label>
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="tags">Tags</Label>
        <Input
          id="tags"
          name="tags"
          defaultValue={project?.tags.join(", ") ?? ""}
          placeholder="character, daz, fantasy"
        />
        <p className="text-xs text-muted-foreground">Separate tags with commas.</p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="video_url">Video link (optional)</Label>
        <Input
          id="video_url"
          name="video_url"
          type="url"
          defaultValue={project?.video_url ?? ""}
          placeholder="https://www.youtube.com/watch?v=..."
          maxLength={300}
        />
        <p className="text-xs text-muted-foreground">
          YouTube or Vimeo links only. The video is embedded from them, not stored on your site.
        </p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <textarea
          id="description"
          name="description"
          defaultValue={project?.description ?? ""}
          rows={8}
          maxLength={10000}
          className={areaClass}
        />
        <p className="text-xs text-muted-foreground">Markdown is supported. Images are not shown here, add them below.</p>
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

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Button type="submit" disabled={pending}>
            {pending ? "Saving…" : project ? "Save project" : "Create project"}
          </Button>
          {project?.status === "published" && (
            <Link href={`/portfolio/${project.slug}`} className="text-sm text-muted-foreground hover:text-foreground">
              View on the site
            </Link>
          )}
        </div>
        {project &&
          (confirmDelete ? (
            <div className="flex items-center gap-2">
              <span className="text-sm text-destructive">Delete this project and its images?</span>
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
