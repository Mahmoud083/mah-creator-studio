"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { Platform } from "@/components/dashboard/pipeline/types";
import type { ImportedContent } from "@/lib/ai-response";
import { duplicateScript, saveScript, setScriptArchived } from "@/lib/actions/scripts";
import { VIDEO_TYPES } from "@/lib/constants/content";
import { SCRIPT_STATUSES } from "@/lib/constants/scripts";
import { AiPromptHelper, type BrandOption } from "./ai-prompt-helper";
import type { CopyMap, ItemOption, Revision, ScriptFull } from "./types";

const fieldClass =
  "h-9 w-full rounded-lg border border-input bg-transparent px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/50 [&>option]:bg-card";
const areaClass =
  "flex w-full rounded-lg border border-input bg-transparent px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/50";

function TextArea({
  id,
  label,
  defaultValue,
  rows,
  maxLength,
  hint,
}: {
  id: string;
  label: string;
  defaultValue: string | null | undefined;
  rows: number;
  maxLength: number;
  hint?: string;
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <textarea
        id={id}
        name={id}
        defaultValue={defaultValue ?? ""}
        rows={rows}
        maxLength={maxLength}
        className={areaClass}
      />
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

export function ScriptForm({
  script,
  revisions,
  brands,
  platforms,
  items,
  copy,
}: {
  script: ScriptFull | null;
  revisions: Revision[];
  brands: BrandOption[];
  platforms: Platform[];
  items: ItemOption[];
  copy: CopyMap;
}) {
  const router = useRouter();
  const latest = revisions[0] ?? null;
  const [override, setOverride] = useState<{
    key: string;
    content: ImportedContent;
    label: string;
  } | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const base: ImportedContent | null = override?.content ?? latest;
  const minutes =
    script?.estimated_duration_sec != null ? Math.floor(script.estimated_duration_sec / 60) : "";
  const seconds = script?.estimated_duration_sec != null ? script.estimated_duration_sec % 60 : "";

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setPending(true);
    setError(null);
    setNotice(null);
    try {
      const result = await saveScript(script?.id ?? null, fd);
      if (result.error) {
        setError(result.error);
        return;
      }
      if (!script && result.id) {
        router.push(`/dashboard/scripts/${result.id}`);
        return;
      }
      setNotice("Saved.");
    } catch {
      setError("Something went wrong. Check your connection and try again.");
    } finally {
      setPending(false);
    }
  }

  async function onDuplicate() {
    if (!script) return;
    setPending(true);
    setError(null);
    try {
      const result = await duplicateScript(script.id);
      if (result.error || !result.id) {
        setError(result.error ?? "Could not duplicate the script.");
        return;
      }
      router.push(`/dashboard/scripts/${result.id}`);
    } catch {
      setError("Something went wrong. Check your connection and try again.");
    } finally {
      setPending(false);
    }
  }

  async function onArchive() {
    if (!script) return;
    setPending(true);
    setError(null);
    try {
      const result = await setScriptArchived(script.id, !script.is_archived);
      if (result.error) setError(result.error);
      else setNotice(script.is_archived ? "Script restored." : "Script archived.");
    } catch {
      setError("Something went wrong. Check your connection and try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-8">
      {script && (
        <div className="flex flex-wrap items-center gap-2">
          <Button type="button" variant="outline" size="sm" disabled={pending} onClick={onDuplicate}>
            Duplicate
          </Button>
          <Button type="button" variant="outline" size="sm" disabled={pending} onClick={onArchive}>
            {script.is_archived ? "Unarchive" : "Archive"}
          </Button>
          {script.is_archived && <span className="text-sm text-muted-foreground">Archived</span>}
        </div>
      )}

      <section className="space-y-4">
        <h2 className="text-base font-semibold">Details</h2>
        <div className="space-y-2">
          <Label htmlFor="title">Title</Label>
          <Input
            id="title"
            name="title"
            defaultValue={script?.title ?? ""}
            required
            maxLength={160}
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="brand_id">Brand</Label>
            <select
              id="brand_id"
              name="brand_id"
              defaultValue={script?.brand_id ?? brands[0]?.id ?? ""}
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
            <Label htmlFor="status">Status</Label>
            <select
              id="status"
              name="status"
              defaultValue={script?.status ?? "draft"}
              className={fieldClass}
            >
              {SCRIPT_STATUSES.map((s) => (
                <option key={s.key} value={s.key}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="video_type">Video type</Label>
            <select
              id="video_type"
              name="video_type"
              defaultValue={script?.video_type ?? ""}
              className={fieldClass}
            >
              <option value="">Not set</option>
              {VIDEO_TYPES.map((t) => (
                <option key={t.key} value={t.key}>
                  {t.label}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="content_item_id">Linked pipeline item</Label>
            <select
              id="content_item_id"
              name="content_item_id"
              defaultValue={script?.content_item_id ?? ""}
              className={fieldClass}
            >
              <option value="">None</option>
              {items.map((i) => (
                <option key={i.id} value={i.id}>
                  {i.title}
                </option>
              ))}
            </select>
          </div>
          <fieldset className="space-y-2">
            <legend className="text-sm font-medium">Estimated duration</legend>
            <div className="flex items-center gap-2">
              <Input
                name="duration_min"
                type="number"
                min={0}
                max={1440}
                defaultValue={minutes}
                aria-label="Minutes"
                className="w-20"
              />
              <span className="text-sm text-muted-foreground">min</span>
              <Input
                name="duration_sec"
                type="number"
                min={0}
                max={59}
                defaultValue={seconds}
                aria-label="Seconds"
                className="w-20"
              />
              <span className="text-sm text-muted-foreground">sec</span>
            </div>
          </fieldset>
          <div className="space-y-2">
            <Label htmlFor="tags">Tags</Label>
            <Input
              id="tags"
              name="tags"
              defaultValue={script?.tags.join(", ") ?? ""}
              placeholder="discipline, morning, short"
            />
            <p className="text-xs text-muted-foreground">Separate tags with commas.</p>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-base font-semibold">Script</h2>
        <AiPromptHelper
          brands={brands}
          onImport={(content, matched) => {
            setOverride({
              key: `import-${Date.now()}`,
              content,
              label:
                matched > 0
                  ? `Filled ${matched} section${matched === 1 ? "" : "s"} from the pasted reply. Review it, then save.`
                  : "Put the pasted reply into Full script. Review it, then save.",
            });
            setNotice(null);
          }}
        />
        {override && (
          <p role="status" className="text-sm text-muted-foreground">
            {override.label}
          </p>
        )}
        <div key={override?.key ?? "current"} className="space-y-4">
          <TextArea id="hook" label="Hook" defaultValue={base?.hook} rows={2} maxLength={2000} />
          <TextArea
            id="body"
            label="Full script"
            defaultValue={base?.body}
            rows={14}
            maxLength={50000}
          />
          <TextArea
            id="closing"
            label="Closing message"
            defaultValue={base?.closing}
            rows={2}
            maxLength={2000}
          />
          <TextArea
            id="cta"
            label="Call to action (optional)"
            defaultValue={base?.cta}
            rows={2}
            maxLength={1000}
          />
          <TextArea
            id="filming_notes"
            label="Filming notes"
            defaultValue={base?.filming_notes}
            rows={3}
            maxLength={5000}
          />
          <TextArea
            id="caption"
            label="Caption"
            defaultValue={base?.caption}
            rows={3}
            maxLength={5000}
          />
          <TextArea
            id="hashtags"
            label="Hashtags"
            defaultValue={base?.hashtags}
            rows={2}
            maxLength={1000}
          />
        </div>
      </section>

      {platforms.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-base font-semibold">Platform titles and descriptions</h2>
          <p className="text-sm text-muted-foreground">
            Leave a platform empty to use the main caption there.
          </p>
          {platforms.map((p) => (
            <fieldset key={p.id} className="space-y-3 rounded-lg border border-border p-4">
              <legend className="px-1 text-sm font-medium">{p.label}</legend>
              <div className="space-y-2">
                <Label htmlFor={`copy_title_${p.id}`}>Title</Label>
                <Input
                  id={`copy_title_${p.id}`}
                  name={`copy_title_${p.id}`}
                  defaultValue={copy[p.id]?.title ?? ""}
                  maxLength={300}
                />
              </div>
              <TextArea
                id={`copy_desc_${p.id}`}
                label="Description"
                defaultValue={copy[p.id]?.description}
                rows={3}
                maxLength={5000}
              />
            </fieldset>
          ))}
        </section>
      )}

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
      <Button type="submit" disabled={pending}>
        {pending ? "Saving…" : script ? "Save script" : "Create script"}
      </Button>

      {script && revisions.length > 0 && (
        <section className="space-y-3 border-t border-border pt-6">
          <h2 className="text-base font-semibold">Revision history</h2>
          <p className="text-sm text-muted-foreground">
            A new revision is saved whenever the writing changes. Loading one fills the editor, and
            nothing changes until you save.
          </p>
          <ul className="space-y-2">
            {revisions.map((r, index) => (
              <li
                key={r.id}
                className="flex items-center justify-between gap-3 rounded-lg border border-border px-3 py-2 text-sm"
              >
                <span>
                  Revision {r.revision_number}
                  {index === 0 && " (latest)"}
                  <span className="ml-2 text-muted-foreground">{r.created_at.slice(0, 10)}</span>
                </span>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setOverride({
                      key: r.id,
                      content: r,
                      label: `Loaded revision ${r.revision_number} into the editor. Save to keep it as a new revision.`,
                    });
                    setNotice(null);
                  }}
                >
                  Load into editor
                </Button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </form>
  );
}
