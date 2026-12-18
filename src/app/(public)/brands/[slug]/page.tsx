import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { MediaImage } from "@/components/public/media-image";
import { ProjectGrid } from "@/components/public/project-grid";
import { SocialLinks } from "@/components/public/social-links";
import { getBrandBySlug, getProjects, getSocialLinks } from "@/lib/queries/public";
import { publicMediaUrl } from "@/lib/supabase/public-url";
import { createPublicClient } from "@/lib/supabase/public";

export const instant = false;
export const metadata: Metadata = { title: "Brand" };

export default async function BrandPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!/^[a-z0-9-]+$/.test(slug)) notFound();
  await connection();

  const db = createPublicClient();
  const [{ brand }, socialRes] = await Promise.all([getBrandBySlug(db, slug), getSocialLinks(db)]);
  if (!brand) notFound();
  const { projects } = await getProjects(db, { brandId: brand.id, featuredFirst: true });

  const links = socialRes.links.filter((l) => l.brand_id === brand.id);
  const cover = publicMediaUrl(brand.cover_path);
  const logo = publicMediaUrl(brand.logo_path);

  return (
    <div className="space-y-10">
      <Link href="/brands" className="text-sm text-muted-foreground hover:text-foreground">
        ← All brands
      </Link>

      <div className="overflow-hidden rounded-2xl border border-border">
        <div className="aspect-[3/1] w-full" style={{ backgroundColor: `${brand.accent_color}26` }}>
          {cover && <MediaImage src={cover} alt="" className="size-full object-cover" />}
        </div>
        <div className="flex flex-col gap-5 p-6 sm:flex-row sm:items-start">
          {logo ? (
            <MediaImage
              src={logo}
              alt={`${brand.name} logo`}
              className="-mt-14 size-24 shrink-0 rounded-2xl border-4 border-background bg-card object-cover"
            />
          ) : (
            <div
              aria-hidden="true"
              className="-mt-14 flex size-24 shrink-0 items-center justify-center rounded-2xl border-4 border-background text-3xl font-semibold text-white"
              style={{ backgroundColor: brand.accent_color }}
            >
              {brand.name.charAt(0)}
            </div>
          )}
          <div className="space-y-3">
            <h1 className="text-3xl font-semibold tracking-tight">{brand.name}</h1>
            {brand.username && <p className="text-sm text-muted-foreground">@{brand.username}</p>}
            {brand.description && (
              <p className="max-w-2xl text-muted-foreground">{brand.description}</p>
            )}
          </div>
        </div>
      </div>

      {projects.length > 0 && (
        <section aria-labelledby="work-heading" className="space-y-4">
          <h2 id="work-heading" className="text-lg font-semibold">
            Work
          </h2>
          <ProjectGrid projects={projects} brands={[brand]} />
        </section>
      )}

      {links.length > 0 && (
        <section aria-labelledby="follow-heading" className="space-y-3">
          <h2 id="follow-heading" className="text-lg font-semibold">
            Follow
          </h2>
          <SocialLinks links={links} />
        </section>
      )}
    </div>
  );
}
