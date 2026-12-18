import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Markdown } from "@/components/public/markdown";
import { MediaImage } from "@/components/public/media-image";
import { VideoEmbed } from "@/components/public/video-embed";
import { kindLabel } from "@/lib/constants/projects";
import { formatDate } from "@/lib/format";
import { getBrands, getProjectBySlug } from "@/lib/queries/public";
import { createPublicClient } from "@/lib/supabase/public";
import { publicMediaUrl } from "@/lib/supabase/public-url";

export const instant = false;
export const metadata: Metadata = { title: "Project" };

export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!/^[a-z0-9-]+$/.test(slug)) notFound();
  await connection();

  const db = createPublicClient();
  const [{ project }, { brands }] = await Promise.all([getProjectBySlug(db, slug), getBrands(db)]);
  if (!project) notFound();

  const brand = brands.find((b) => b.id === project.brand_id);
  const cover = publicMediaUrl(project.cover_path);

  return (
    <article className="space-y-8">
      <Link href="/portfolio" className="text-sm text-muted-foreground hover:text-foreground">
        ← Portfolio
      </Link>

      <header className="max-w-3xl space-y-3">
        <h1 className="text-4xl font-semibold tracking-tight">{project.title}</h1>
        <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
          {brand && (
            <Link href={`/brands/${brand.slug}`} className="inline-flex items-center gap-1 hover:text-foreground">
              <span aria-hidden="true" className="size-2 rounded-full" style={{ backgroundColor: brand.accent_color }} />
              {brand.name}
            </Link>
          )}
          <span>{kindLabel(project.kind)}</span>
          {project.published_at && <span>{formatDate(project.published_at)}</span>}
        </p>
        {project.tags.length > 0 && (
          <p className="text-sm text-muted-foreground">{project.tags.map((t) => `#${t}`).join(" ")}</p>
        )}
      </header>

      {project.video_url ? (
        <VideoEmbed url={project.video_url} title={project.title} />
      ) : (
        cover && (
          <MediaImage src={cover} alt={project.title} className="w-full rounded-2xl border border-border object-cover" />
        )
      )}

      {project.description && (
        <div className="max-w-2xl">
          <Markdown>{project.description}</Markdown>
        </div>
      )}

      {project.images.length > 0 && (
        <section aria-label="Gallery" className="grid gap-4 sm:grid-cols-2">
          {project.images.map((img, i) => {
            const src = publicMediaUrl(img.path);
            if (!src) return null;
            return (
              <MediaImage
                key={img.id}
                src={src}
                alt={img.alt_text || `${project.title}, image ${i + 1}`}
                className="w-full rounded-xl border border-border object-cover"
              />
            );
          })}
        </section>
      )}
    </article>
  );
}
