"use client";

import { useState } from "react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { Brand } from "@/components/dashboard/pipeline/types";
import { VIDEO_TYPES } from "@/lib/constants/content";
import { SCRIPT_STATUSES } from "@/lib/constants/scripts";
import { cn } from "@/lib/utils";
import type { ScriptRow } from "./types";

const filterClass =
  "h-9 rounded-lg border border-input bg-transparent px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/50 [&>option]:bg-card";

function formatDuration(total: number) {
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
}

export function ScriptList({ scripts, brands }: { scripts: ScriptRow[]; brands: Brand[] }) {
  const [query, setQuery] = useState("");
  const [brand, setBrand] = useState("all");
  const [status, setStatus] = useState("all");
  const [showArchived, setShowArchived] = useState(false);

  const brandById = new Map(brands.map((b) => [b.id, b]));
  const needle = query.trim().toLowerCase();

  const shown = scripts.filter(
    (s) =>
      (showArchived || !s.is_archived) &&
      (brand === "all" || s.brand_id === brand) &&
      (status === "all" || s.status === status) &&
      (!needle ||
        s.title.toLowerCase().includes(needle) ||
        s.tags.some((t) => t.includes(needle)) ||
        (s.hook ?? "").toLowerCase().includes(needle)),
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <Input
          type="search"
          aria-label="Search scripts"
          placeholder="Search title, tags or hook"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="max-w-64"
        />
        <select
          aria-label="Filter by brand"
          value={brand}
          onChange={(e) => setBrand(e.target.value)}
          className={filterClass}
        >
          <option value="all">All brands</option>
          {brands.map((b) => (
            <option key={b.id} value={b.id}>
              {b.name}
            </option>
          ))}
        </select>
        <select
          aria-label="Filter by status"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className={filterClass}
        >
          <option value="all">All statuses</option>
          {SCRIPT_STATUSES.map((s) => (
            <option key={s.key} value={s.key}>
              {s.label}
            </option>
          ))}
        </select>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={showArchived}
            onChange={(e) => setShowArchived(e.target.checked)}
            className="size-4"
          />
          Show archived
        </label>
        <Link href="/dashboard/scripts/new" className={cn(buttonVariants(), "ml-auto")}>
          New script
        </Link>
      </div>

      {scripts.length === 0 && (
        <p className="text-sm text-muted-foreground">
          No scripts yet. Click New script to write your first one.
        </p>
      )}
      {scripts.length > 0 && shown.length === 0 && (
        <p className="text-sm text-muted-foreground">No scripts match these filters.</p>
      )}

      <ul className="grid gap-3 sm:grid-cols-2">
        {shown.map((s) => {
          const b = brandById.get(s.brand_id);
          const statusLabel = SCRIPT_STATUSES.find((x) => x.key === s.status)?.label;
          const typeLabel = VIDEO_TYPES.find((t) => t.key === s.video_type)?.label;
          return (
            <li key={s.id}>
              <Link
                href={`/dashboard/scripts/${s.id}`}
                className={cn(
                  "block space-y-2 rounded-xl border border-border bg-card p-4 transition-colors hover:bg-accent/40",
                  s.is_archived && "opacity-60",
                )}
              >
                <p className="font-medium leading-snug">{s.title}</p>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                  <span className="inline-flex items-center gap-1">
                    <span
                      aria-hidden="true"
                      className="size-2 rounded-full"
                      style={{ backgroundColor: b?.accent_color ?? "#8b5cf6" }}
                    />
                    {b?.name ?? "Unknown brand"}
                  </span>
                  <span>{statusLabel}</span>
                  {typeLabel && <span>{typeLabel}</span>}
                  {s.estimated_duration_sec !== null && (
                    <span>{formatDuration(s.estimated_duration_sec)}</span>
                  )}
                  {s.is_archived && <span>Archived</span>}
                </div>
                {s.hook && (
                  <p className="line-clamp-2 text-sm text-muted-foreground">{s.hook}</p>
                )}
                {s.tags.length > 0 && (
                  <p className="text-xs text-muted-foreground">
                    {s.tags.map((t) => `#${t}`).join(" ")}
                  </p>
                )}
                <p className="text-xs text-muted-foreground">Updated {s.updated_at.slice(0, 10)}</p>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
