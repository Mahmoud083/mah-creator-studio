import { z } from "zod";
import { PRIORITIES, STAGE_KEYS, VIDEO_TYPE_KEYS } from "@/lib/constants/content";

export const contentItemSchema = z.object({
  title: z.string().trim().min(1, "Title is required").max(160, "Title must be 160 characters or fewer"),
  brand_id: z.string().uuid("Choose a brand"),
  stage: z.enum(STAGE_KEYS),
  priority: z.enum(PRIORITIES),
  video_type: z.enum(VIDEO_TYPE_KEYS).nullable(),
  due_date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Use a valid date")
    .nullable(),
  notes: z
    .string()
    .trim()
    .max(5000, "Notes must be 5000 characters or fewer")
    .transform((v) => v || null),
  platform_ids: z.array(z.string().uuid()),
});

export const moveSchema = z.object({
  id: z.string().uuid(),
  stage: z.enum(STAGE_KEYS),
  position: z.number().refine((n) => Number.isFinite(n) && Math.abs(n) < 1e12, "Invalid position"),
});
