import type { Priority, StageKey } from "@/lib/constants/content";

export type Brand = { id: string; name: string; accent_color: string };
export type Platform = { id: string; label: string };
export type Item = {
  id: string;
  brand_id: string;
  title: string;
  notes: string | null;
  stage: StageKey;
  position: number;
  priority: Priority;
  due_date: string | null;
  video_type: string | null;
  is_archived: boolean;
  platform_ids: string[];
};
