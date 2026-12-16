import type { ScriptStatus } from "@/lib/constants/scripts";

export type ScriptRow = {
  id: string;
  title: string;
  brand_id: string;
  status: ScriptStatus;
  video_type: string | null;
  tags: string[];
  is_archived: boolean;
  updated_at: string;
  estimated_duration_sec: number | null;
  hook: string | null;
};

export type ScriptFull = {
  id: string;
  title: string;
  brand_id: string;
  content_item_id: string | null;
  video_type: string | null;
  status: ScriptStatus;
  estimated_duration_sec: number | null;
  tags: string[];
  is_archived: boolean;
};

export type Revision = {
  id: string;
  revision_number: number;
  hook: string | null;
  body: string | null;
  closing: string | null;
  cta: string | null;
  filming_notes: string | null;
  caption: string | null;
  hashtags: string | null;
  created_at: string;
};

export type ItemOption = { id: string; title: string };
export type CopyMap = Record<string, { title: string | null; description: string | null }>;
