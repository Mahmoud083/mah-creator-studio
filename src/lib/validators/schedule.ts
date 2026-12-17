import { z } from "zod";
import { SCHEDULE_STATUS_KEYS } from "@/lib/constants/schedule";

export const scheduleSchema = z.object({
  content_item_id: z.string().uuid("Choose a pipeline item"),
  platform_id: z.string().uuid("Choose a platform"),
  scheduled_on: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a date"),
  scheduled_time: z
    .string()
    .regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Use a valid time")
    .nullable(),
  status: z.enum(SCHEDULE_STATUS_KEYS),
  external_url: z
    .string()
    .trim()
    .max(500, "Link is too long")
    .refine((v) => v === "" || /^https?:\/\//i.test(v), "Link must start with http:// or https://")
    .transform((v) => v || null),
});
