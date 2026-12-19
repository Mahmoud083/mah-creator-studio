export type ArticleRow = {
  id: string;
  brand_id: string | null;
  slug: string;
  title: string;
  status: string;
  tags: string[];
  published_at: string | null;
  updated_at: string;
};

export type ArticleFull = ArticleRow & {
  excerpt: string | null;
  body_md: string;
  cover_path: string | null;
  seo_title: string | null;
  seo_description: string | null;
};
