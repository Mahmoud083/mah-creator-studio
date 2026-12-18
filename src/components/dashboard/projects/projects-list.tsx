"use client";

import { useState } from "react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { Brand } from "@/components/dashboard/pipeline/types";
import { MediaImage } from "@/components/public/media-image";
import { PROJECT_KINDS, kindLabel } from "@/lib/constants/projects";
import { publicMediaUrl } from "@/lib/supabase/public-url";
import { cn } from "@/lib/utils";
import type { ProjectRow } from "./types";

const filterClass =
  "h-9 rounded-lg border border-input bg-transparent px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/50 [&>option]:bg-card";

export function ProjectsList({ projects, brands }: { projects: ProjectRow[]; brands: Brand[] }) {
  const [query, setQuery] = useState("");
  const [brand, setBrand] = useState("all");
  const [status, setStatus] = useState("all");
  const [kind, setKind] = useState("all");

  const brandById = new Map(brands.map((b) => [b.id, b]));
  const needle = query.trim().toLowerCase();
  const shown = projects.filter(
    (p) =>
      (brand === "all" || p.brand_id === brand) &&
      (status === "all" || p.status === status) &&
      (kind === "all" || p.kind === kind) &&
      (!needle || p.title.toLowerCase().includes(needle) || p.tags.some((t) => t.includes(needle))),
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <Input
          type="search"
          aria-label="Search projects"
          placeholder="Search title or tag"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="max-w-64"
        />
        <select aria-label="Filter by brand" value={brand} onChange={(e) => setBrand(e.target.value)} className={filterClass}>
          <option value="all">All brands</option>
          {brands.map((b) => (
            <option key={b.id} value={b.id}>
              {b.name}
            </option>
          ))}
        </select>
        <select aria-label="Filter by status" value={status} onChange={(e) => setStatus(e.target.value)} className={filterClass}>
          <option value="all">All statuses</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
        </select>
        <select aria-label="Filter by type" value={kind} onChange={(e) => setKind(e.target.value)} className={filterClass}>
          <option value="all">All types</option>
          {PROJECT_KINDS.map((k) => (
            <option key={k.key} value={k.key}>
              {k.label}
            </option>
          ))}
        </select>
        <Link href="/dashboard/projects/new" className={cn(buttonVariants(), "ml-auto")}>
          New project
        </Link>
      </div>

      {projects.length === 0 && (
        <p className="text-sm text-muted-foreground">No projects yet. Click New project to add your first one.</p>
      )}
      {projects.length > 0 && shown.length === 0 && (
        <p className="text-sm text-muted-foreground">No projects match these filters.</p>
      )}

      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((p) => {
          const cover = publicMediaUrl(p.cover_path);
          const b = brandById.get(p.brand_id);
          return (
            <li key={p.id}>
              <Link
                href={`/dashboard/projects/${p.id}`}
                className="block overflow-hidden rounded-xl border border-border bg-card transition-colors hover:bg-accent/40"
              >
                <div className="aspect-[4/3] w-full bg-muted">
                  {cover ? (
                    <MediaImage src={cover} alt="" className="size-full object-cover" />
                  ) : (
                    <div className="flex size-full items-center justify-center text-xs text-muted-foreground">
                      No cover
                    </div>
                  )}
                </div>
                <div className="space-y-1 p-3">
                  <p className="text-sm font-medium leading-snug">{p.title}</p>
                  <p className="flex flex-wrap items-center gap-x-2 text-xs text-muted-foreground">
                    <span>{b?.name ?? "Unknown brand"}</span>
                    <span>{kindLabel(p.kind)}</span>
                    <span className={p.status === "published" ? "text-foreground" : ""}>
                      {p.status === "published" ? "Published" : "Draft"}
                    </span>
                    {p.is_featured && <span>Featured</span>}
                  </p>
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
