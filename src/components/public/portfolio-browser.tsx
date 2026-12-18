"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { PROJECT_KINDS } from "@/lib/constants/projects";
import type { PublicBrand, PublicProject } from "@/lib/queries/public";
import { ProjectGrid } from "./project-grid";

const filterClass =
  "h-9 rounded-lg border border-input bg-transparent px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/50 [&>option]:bg-card";

export function PortfolioBrowser({
  projects,
  brands,
}: {
  projects: PublicProject[];
  brands: PublicBrand[];
}) {
  const [query, setQuery] = useState("");
  const [brand, setBrand] = useState("all");
  const [kind, setKind] = useState("all");
  const [tag, setTag] = useState("all");

  const allTags = [...new Set(projects.flatMap((p) => p.tags))].sort();
  const needle = query.trim().toLowerCase();

  const shown = projects.filter(
    (p) =>
      (brand === "all" || p.brand_id === brand) &&
      (kind === "all" || p.kind === kind) &&
      (tag === "all" || p.tags.includes(tag)) &&
      (!needle ||
        p.title.toLowerCase().includes(needle) ||
        p.tags.some((t) => t.includes(needle))),
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-3">
        <Input
          type="search"
          aria-label="Search projects"
          placeholder="Search by title or tag"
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
        <select aria-label="Filter by type" value={kind} onChange={(e) => setKind(e.target.value)} className={filterClass}>
          <option value="all">All types</option>
          {PROJECT_KINDS.map((k) => (
            <option key={k.key} value={k.key}>
              {k.label}
            </option>
          ))}
        </select>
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
      </div>

      <p className="text-sm text-muted-foreground" role="status">
        {shown.length} {shown.length === 1 ? "project" : "projects"}
      </p>

      {projects.length === 0 ? (
        <p className="text-muted-foreground">No projects are published yet.</p>
      ) : shown.length === 0 ? (
        <p className="text-muted-foreground">No projects match these filters.</p>
      ) : (
        <ProjectGrid projects={shown} brands={brands} />
      )}
    </div>
  );
}
