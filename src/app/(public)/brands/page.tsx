import type { Metadata } from "next";
import { connection } from "next/server";
import { BrandCard } from "@/components/public/brand-card";
import { getBrands } from "@/lib/queries/public";
import { createPublicClient } from "@/lib/supabase/public";

export const instant = false;
export const metadata: Metadata = {
  title: "Brands",
  description: "The creator brands: self-improvement, art, 3D and gaming.",
};

export default async function BrandsPage() {
  await connection();
  const { brands, failed } = await getBrands(createPublicClient());

  return (
    <div className="space-y-10">
      <div className="max-w-2xl space-y-3">
        <h1 className="text-4xl font-semibold tracking-tight">Brands</h1>
        <p className="text-muted-foreground">
          Separate creative identities, each with its own focus and its own corner of the internet.
        </p>
      </div>
      {failed ? (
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
    </div>
  );
}
