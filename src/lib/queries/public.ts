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

export type PublicProject = {
  id: string;
  brand_id: string;
  slug: string;
  title: string;
  kind: string;
  tags: string[];
  is_featured: boolean;
  published_at: string | null;
  cover_path: string | null;
};

export type ProjectDetail = PublicProject & {
  description: string | null;
  video_url: string | null;
  images: { id: string; path: string; alt_text: string | null }[];
};

const PROJECT_FIELDS = "id, brand_id, slug, title, kind, tags, is_featured, published_at, cover_path";

/** Published projects of active brands. Row-level security enforces this too. */
export async function getProjects(
  db: SupabaseClient,
  opts: { brandId?: string; featuredOnly?: boolean; featuredFirst?: boolean; limit?: number } = {},
) {
  let query = db.from("projects").select(PROJECT_FIELDS).eq("status", "published");
  if (opts.brandId) query = query.eq("brand_id", opts.brandId);
  if (opts.featuredOnly) query = query.eq("is_featured", true);
  if (opts.featuredFirst) query = query.order("is_featured", { ascending: false });
  query = query.order("published_at", { ascending: false, nullsFirst: false });
  if (opts.limit) query = query.limit(opts.limit);

  const { data, error } = await query;
  return { projects: (data ?? []) as PublicProject[], failed: Boolean(error) };
}

export async function getProjectBySlug(db: SupabaseClient, slug: string) {
  const { data, error } = await db
    .from("projects")
    .select(`${PROJECT_FIELDS}, description, video_url`)
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle();
  if (error || !data) return { project: null as ProjectDetail | null, failed: Boolean(error) };

  const { data: images } = await db
    .from("project_images")
    .select("id, path, alt_text")
    .eq("project_id", (data as { id: string }).id)
    .order("position");

  return {
    project: {
      ...(data as Omit<ProjectDetail, "images">),
      images: (images ?? []) as ProjectDetail["images"],
    },
    failed: false,
  };
}

export type PublicArticle = {
  id: string;
  brand_id: string | null;
  slug: string;
  title: string;
  excerpt: string | null;
  cover_path: string | null;
  tags: string[];
  published_at: string | null;
};

export type ArticleDetail = PublicArticle & {
  body_md: string;
  seo_title: string | null;
  seo_description: string | null;
};

const ARTICLE_FIELDS = "id, brand_id, slug, title, excerpt, cover_path, tags, published_at";

/** Published articles, newest first. Row-level security enforces this too. */
export async function getArticles(db: SupabaseClient, opts: { limit?: number } = {}) {
  let query = db
    .from("articles")
    .select(ARTICLE_FIELDS)
    .eq("status", "published")
    .order("published_at", { ascending: false, nullsFirst: false });
  if (opts.limit) query = query.limit(opts.limit);
  const { data, error } = await query;
  return { articles: (data ?? []) as PublicArticle[], failed: Boolean(error) };
}

export async function getArticleBySlug(db: SupabaseClient, slug: string) {
  const { data, error } = await db
    .from("articles")
    .select(`${ARTICLE_FIELDS}, body_md, seo_title, seo_description`)
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle();
  return { article: (data as ArticleDetail | null) ?? null, failed: Boolean(error) };
}
