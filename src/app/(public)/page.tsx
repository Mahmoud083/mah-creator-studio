import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { ArticleCard } from "@/components/public/article-card";
import { BrandCard } from "@/components/public/brand-card";
import { ProjectGrid } from "@/components/public/project-grid";
import { SocialLinks } from "@/components/public/social-links";
import { buttonVariants } from "@/components/ui/button";
import {
  getArticles,
  getBrands,
  getProjects,
  getSiteSettings,
  getSocialLinks,
} from "@/lib/queries/public";
import { createPublicClient } from "@/lib/supabase/public";
import { cn } from "@/lib/utils";

export const instant = false;
export const metadata: Metadata = {
  title: { absolute: "Mah Creator Studio" },
  description: "Art, 3D, gaming and self-improvement content by Mah.",
};

export default async function HomePage() {
  await connection();
  const db = createPublicClient();
  const [{ hero }, brandsRes, socialRes, featuredRes, recentRes, articlesRes] = await Promise.all([
    getSiteSettings(db),
    getBrands(db),
    getSocialLinks(db),
    getProjects(db, { featuredOnly: true, limit: 3 }),
    getProjects(db, { limit: 6 }),
    getArticles(db, { limit: 3 }),
  ]);

  const brands = brandsRes.brands;
  const featured = featuredRes.projects;
  const featuredIds = new Set(featured.map((p) => p.id));
  const recent = recentRes.projects.filter((p) => !featuredIds.has(p.id));
  const withLinks = brands
    .map((b) => ({ brand: b, links: socialRes.links.filter((l) => l.brand_id === b.id) }))
    .filter((x) => x.links.length > 0);

  return (
    <div className="space-y-20">
      <section className="space-y-6 pt-6">
        <h1 className="max-w-3xl text-4xl font-semibold tracking-tight md:text-6xl">{hero.headline}</h1>
        {hero.subheadline && (
          <p className="max-w-2xl text-lg text-muted-foreground">{hero.subheadline}</p>
        )}
        <div className="flex flex-wrap gap-3">
          <Link href="/brands" className={buttonVariants()}>
            Explore the brands
          </Link>
          <Link href="/about" className={cn(buttonVariants({ variant: "outline" }))}>
            About me
          </Link>
        </div>
      </section>

      <section aria-labelledby="brands-heading" className="space-y-6">
        <div className="flex items-end justify-between gap-4">
          <h2 id="brands-heading" className="text-2xl font-semibold tracking-tight">
            The brands
          </h2>
          <Link href="/brands" className="text-sm text-muted-foreground hover:text-foreground">
            See all
          </Link>
        </div>
        {brandsRes.failed ? (
          <p role="alert" className="text-sm text-destructive">
            Could not load the brands. Please refresh the page.
          </p>
        ) : brands.length === 0 ? (
          <p className="text-sm text-muted-foreground">No brands are published yet.</p>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2">
            {brands.map((b) => (
              <BrandCard key={b.id} brand={b} />
            ))}
          </div>
        )}
      </section>

      {featured.length > 0 && (
        <section aria-labelledby="featured-heading" className="space-y-6">
          <div className="flex items-end justify-between gap-4">
            <h2 id="featured-heading" className="text-2xl font-semibold tracking-tight">
              Featured work
            </h2>
            <Link href="/portfolio" className="text-sm text-muted-foreground hover:text-foreground">
              View portfolio
            </Link>
          </div>
          <ProjectGrid projects={featured} brands={brands} />
        </section>
      )}

      {recent.length > 0 && (
        <section aria-labelledby="recent-heading" className="space-y-6">
          <h2 id="recent-heading" className="text-2xl font-semibold tracking-tight">
            Recent work
          </h2>
          <ProjectGrid projects={recent} brands={brands} />
        </section>
      )}

      {articlesRes.articles.length > 0 && (
        <section aria-labelledby="reflections-heading" className="space-y-6">
          <div className="flex items-end justify-between gap-4">
            <h2 id="reflections-heading" className="text-2xl font-semibold tracking-tight">
              Latest reflections
            </h2>
            <Link href="/reflections" className="text-sm text-muted-foreground hover:text-foreground">
              Read more
            </Link>
          </div>
          <ul className="space-y-4">
            {articlesRes.articles.map((a) => (
              <li key={a.id}>
                <ArticleCard article={a} />
              </li>
            ))}
          </ul>
        </section>
      )}

      {withLinks.length > 0 && (
        <section aria-labelledby="links-heading" className="space-y-6">
          <h2 id="links-heading" className="text-2xl font-semibold tracking-tight">
            Find me online
          </h2>
          <div className="space-y-5">
            {withLinks.map(({ brand, links }) => (
              <div key={brand.id} className="space-y-2">
                <h3 className="text-sm font-medium text-muted-foreground">{brand.name}</h3>
                <SocialLinks links={links} />
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
