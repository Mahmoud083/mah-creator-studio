import type { Metadata } from "next";
import { connection } from "next/server";
import { SiteForms } from "@/components/dashboard/site/site-forms";
import { parseSiteSettings } from "@/lib/site";
import { createClient } from "@/lib/supabase/server";

export const instant = false;
export const metadata: Metadata = { title: "Site content" };

export default async function SitePage() {
  await connection();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("site_settings")
    .select("key, value")
    .in("key", ["hero", "about", "contact"]);

  const settings = parseSiteSettings((data ?? []) as { key: string; value: unknown }[]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Site content</h1>
        <p className="text-sm text-muted-foreground">
          The text on your public website. Brand details, images and social links are edited under
          Brands.
        </p>
      </div>
      {error ? (
        <p role="alert" className="text-sm text-destructive">
          Could not load the site content. Please refresh the page.
        </p>
      ) : (
        <SiteForms hero={settings.hero} about={settings.about} contact={settings.contact} />
      )}
    </div>
  );
}
