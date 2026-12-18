import type { Metadata } from "next";
import { connection } from "next/server";
import { PortfolioBrowser } from "@/components/public/portfolio-browser";
import { getBrands, getProjects } from "@/lib/queries/public";
import { createPublicClient } from "@/lib/supabase/public";

export const instant = false;
export const metadata: Metadata = {
  title: "Portfolio",
  description: "Artwork, 3D renders, videos and other creative projects.",
};

export default async function PortfolioPage() {
  await connection();
  const db = createPublicClient();
  const [brandsRes, projectsRes] = await Promise.all([
    getBrands(db),
    getProjects(db, { featuredFirst: true }),
  ]);

  return (
    <div className="space-y-10">
      <div className="max-w-2xl space-y-3">
        <h1 className="text-4xl font-semibold tracking-tight">Portfolio</h1>
        <p className="text-muted-foreground">
          Artwork, 3D renders, videos and other projects across all the brands.
        </p>
      </div>
      {brandsRes.failed || projectsRes.failed ? (
        <p role="alert" className="text-sm text-destructive">
          Could not load the portfolio. Please refresh the page.
        </p>
      ) : (
        <PortfolioBrowser projects={projectsRes.projects} brands={brandsRes.brands} />
      )}
    </div>
  );
}
