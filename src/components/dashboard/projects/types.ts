export type ProjectRow = {
  id: string;
  brand_id: string;
  slug: string;
  title: string;
  kind: string;
  status: string;
  is_featured: boolean;
  tags: string[];
  cover_path: string | null;
  updated_at: string;
};

export type ProjectFull = ProjectRow & {
  description: string | null;
  video_url: string | null;
};

export type ProjectImage = { id: string; path: string; alt_text: string | null; position: number };
