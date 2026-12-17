import type { StageKey } from "@/lib/constants/content";
import type { ScheduleStatus } from "@/lib/constants/schedule";

export type ScheduleEntry = {
  id: string;
  content_item_id: string;
  platform_id: string;
  scheduled_on: string;
  scheduled_time: string | null;
  status: ScheduleStatus;
  external_url: string | null;
};

export type CalItem = {
  id: string;
  brand_id: string;
  title: string;
  stage: StageKey;
  due_date: string | null;
  is_archived: boolean;
  platform_ids: string[];
};
