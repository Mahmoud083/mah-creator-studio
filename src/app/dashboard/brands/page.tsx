import type { Metadata } from "next";
import { connection } from "next/server";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { createClient } from "@/lib/supabase/server";
import { publicMediaUrl } from "@/lib/supabase/public-url";

export const metadata: Metadata = { title: "Brands" };

type BrandRow = {
  id: string;
  name: string;
  username: string | null;
  description: string | null;
  accent_color: string;
  logo_path: string | null;
  is_active: boolean;
};

export default async function BrandsPage() {
  await connection();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("brands")
    .select("id, name, username, description, accent_color, logo_path, is_active")
    .order("sort_order");
  const brands = (data ?? []) as BrandRow[];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Brands</h1>
        <p className="text-sm text-muted-foreground">
          Manage your four creator brands. Click one to edit it.
        </p>
      </div>

      {error && (
        <p role="alert" className="text-sm text-destructive">
          Could not load brands. Please refresh the page.
        </p>
      )}
      {!error && brands.length === 0 && (
        <p className="text-sm text-muted-foreground">No brands found.</p>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        {brands.map((b) => {
          const logo = publicMediaUrl(b.logo_path);
          return (
            <Link key={b.id} href={`/dashboard/brands/${b.id}`} className="block">
              <Card className="transition-colors hover:bg-accent/40">
                <CardContent className="flex items-start gap-4">
                  {logo ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={logo}
                      alt=""
                      className="size-12 rounded-lg border border-border object-cover"
                    />
                  ) : (
                    <div
                      aria-hidden="true"
                      className="flex size-12 items-center justify-center rounded-lg text-lg font-semibold text-white"
                      style={{ backgroundColor: b.accent_color }}
                    >
                      {b.name.charAt(0)}
                    </div>
                  )}
                  <div className="min-w-0 space-y-1">
                    <p className="font-medium">
                      {b.name}
                      {!b.is_active && (
                        <span className="ml-2 text-xs font-normal text-muted-foreground">
                          Inactive
                        </span>
                      )}
                    </p>
                    {b.username && (
                      <p className="text-xs text-muted-foreground">@{b.username}</p>
                    )}
                    {b.description && (
                      <p className="line-clamp-2 text-sm text-muted-foreground">
                        {b.description}
                      </p>
                    )}
                  </div>
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </div>
    </div>
  );
}