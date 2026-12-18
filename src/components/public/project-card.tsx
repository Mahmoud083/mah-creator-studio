import Link from "next/link";
import type { PublicBrand, PublicProject } from "@/lib/queries/public";
import { kindLabel } from "@/lib/constants/projects";
import { publicMediaUrl } from "@/lib/supabase/public-url";
import { MediaImage } from "./media-image";

export function ProjectCard({ project, brand }: { project: PublicProject; brand: PublicBrand | undefined }) {
  const cover = publicMediaUrl(project.cover_path);
  const accent = brand?.accent_color ?? "#8b5cf6";

  return (
    <Link
      href={`/portfolio/${project.slug}`}
      className="group block overflow-hidden rounded-2xl border border-border bg-card transition-colors hover:border-foreground/20"
    >
      <div className="aspect-[4/3] w-full" style={{ backgroundColor: `${accent}26` }}>
        {cover ? (
          <MediaImage src={cover} alt="" className="size-full object-cover" />
        ) : (
          <div className="flex size-full items-center justify-center text-sm text-muted-foreground">
            {kindLabel(project.kind)}
          </div>
        )}
      </div>
      <div className="space-y-1 p-4">
        <h3 className="font-medium leading-snug group-hover:underline group-hover:underline-offset-4">
          {project.title}
        </h3>
        <p className="flex flex-wrap items-center gap-x-2 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1">
            <span aria-hidden="true" className="size-2 rounded-full" style={{ backgroundColor: accent }} />
            {brand?.name ?? "Unknown brand"}
          </span>
          <span>{kindLabel(project.kind)}</span>
          {project.is_featured && <span>Featured</span>}
        </p>
      </div>
    </Link>
  );
}
