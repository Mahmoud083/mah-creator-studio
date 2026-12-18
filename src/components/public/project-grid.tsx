import type { PublicBrand, PublicProject } from "@/lib/queries/public";
import { ProjectCard } from "./project-card";

export function ProjectGrid({
  projects,
  brands,
}: {
  projects: PublicProject[];
  brands: PublicBrand[];
}) {
  const brandById = new Map(brands.map((b) => [b.id, b]));
  return (
    <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {projects.map((p) => (
        <li key={p.id}>
          <ProjectCard project={p} brand={brandById.get(p.brand_id)} />
        </li>
      ))}
    </ul>
  );
}
