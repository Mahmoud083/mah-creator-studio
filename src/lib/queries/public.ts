import type { SupabaseClient } from "@supabase/supabase-js";
import { parseSiteSettings } from "@/lib/site";

export type PublicBrand = {
  id: string;
  slug: string;
  name: string;
  username: string | null;
  description: string | null;
  accent_color: string;
  logo_path: string | null;
  cover_path: string | null;
};

export type SocialLink = {
  brand_id: string;
  platform: string;
  handle: string | null;
  url: string | null;
};

const BRAND_FIELDS = "id, slug, name, username, description, accent_color, logo_path, cover_path";

export async function getBrands(db: SupabaseClient) {
  const { data, error } = await db
    .from("brands")
    .select(BRAND_FIELDS)
    .eq("is_active", true)
    .order("sort_order");
  return { brands: (data ?? []) as PublicBrand[], failed: Boolean(error) };
}

export async function getBrandBySlug(db: SupabaseClient, slug: string) {
  const { data, error } = await db
    .from("brands")
    .select(BRAND_FIELDS)
    .eq("slug", slug)
    .eq("is_active", true)
    .maybeSingle();
  return { brand: (data as PublicBrand | null) ?? null, failed: Boolean(error) };
}

type SocialRow = {
  brand_id: string;
  handle: string | null;
  url: string | null;
  platforms: { label: string; sort_order: number } | { label: string; sort_order: number }[] | null;
};

/** Public social accounts. Accounts on a disabled platform are hidden because the platform row is not readable. */
export async function getSocialLinks(db: SupabaseClient) {
  const { data, error } = await db
    .from("social_accounts")
    .select("brand_id, handle, url, platforms(label, sort_order)")
    .eq("is_public", true);

  const rows = (data ?? []) as unknown as SocialRow[];
  const links: (SocialLink & { order: number })[] = [];
  for (const row of rows) {
    const platform = Array.isArray(row.platforms) ? row.platforms[0] : row.platforms;
    if (!platform || (!row.handle && !row.url)) continue;
    links.push({
      brand_id: row.brand_id,
      platform: platform.label,
      handle: row.handle,
      url: row.url,
      order: platform.sort_order,
    });
  }
  links.sort((a, b) => a.order - b.order);
  return { links: links as SocialLink[], failed: Boolean(error) };
}

export async function getSiteSettings(db: SupabaseClient) {
  const { data } = await db
    .from("site_settings")
    .select("key, value")
    .in("key", ["hero", "about", "contact"]);
  return parseSiteSettings((data ?? []) as { key: string; value: unknown }[]);
}
