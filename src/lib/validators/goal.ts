import { z } from "zod";
import { VIDEO_TYPE_KEYS } from "@/lib/constants/content";

export const goalSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Title is required")
    .max(120, "Title must be 120 characters or fewer"),
  brand_id: z.string().uuid().nullable(),
  platform_id: z.string().uuid().nullable(),
  video_type: z.enum(VIDEO_TYPE_KEYS).nullable(),
  target_count: z
    .number()
    .int("Target must be a whole number")
    .min(1, "Target must be at least 1")
    .max(1000, "Target is too high"),
  period_days: z
    .number()
    .int("Period must be whole days")
    .min(1, "Period must be at least 1 day")
    .max(365, "Period can be at most 365 days"),
  start_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a start date"),
});
