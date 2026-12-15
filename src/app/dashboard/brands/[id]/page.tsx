import type { Metadata } from "next";
import { connection } from "next/server";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BrandForm } from "@/components/dashboard/brands/brand-form";
import { ImageUpload } from "@/components/dashboard/brands/image-upload";
import { SocialForm } from "@/components/dashboard/brands/social-form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { createClient } from "@/lib/supabase/server";

export const instant = false;
export const metadata: Metadata = { title: "Edit brand" };

type Brand = {
  id: string;
  name: string;
  username: string | null;
  description: string | null;
  accent_color: string;
  logo_path: string | null;
  cover_path: string | null;
  is_active: boolean;
};
type Account = {
  platform_id: string;
  handle: string | null;
  url: string | null;
  is_public: boolean;
};

export default async function EditBrandPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await connection();
  const supabase = await createClient();

  const { data: brandData } = await supabase
    .from("brands")
    .select("id, name, username, description, accent_color, logo_path, cover_path, is_active")
    .eq("id", id)
    .maybeSingle();
  if (!brandData) notFound();
  const brand = brandData as Brand;

  const { data: platformData } = await supabase
    .from("platforms")
    .select("id, label")
    .order("sort_order");
  const platforms = (platformData ?? []) as { id: string; label: string }[];

  const { data: socialData } = await supabase
    .from("social_accounts")
    .select("platform_id, handle, url, is_public")
    .eq("brand_id", id);
  const accounts: Record<string, Omit<Account, "platform_id">> = {};
  for (const a of (socialData ?? []) as Account[]) accounts[a.platform_id] = a;

  return (
    <div className="space-y-6">
      <div>
        <Link href="/dashboard/brands" className="text-sm text-muted-foreground hover:text-foreground">
          ← Brands
        </Link>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight">{brand.name}</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Details</CardTitle>
          <CardDescription>Shown on the public site once Phase 3 is built.</CardDescription>
        </CardHeader>
        <CardContent>
          <BrandForm brand={brand} />
        </CardContent>
      </Card>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Logo / profile image</CardTitle>
          </CardHeader>
          <CardContent>
            <ImageUpload brandId={brand.id} kind="logo" currentPath={brand.logo_path} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Cover image</CardTitle>
          </CardHeader>
          <CardContent>
            <ImageUpload brandId={brand.id} kind="cover" currentPath={brand.cover_path} />
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Social links</CardTitle>
          <CardDescription>
            Nothing is assumed. Add only the accounts you actually have.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <SocialForm brandId={brand.id} platforms={platforms} accounts={accounts} />
        </CardContent>
      </Card>
    </div>
  );
}