import { z } from "zod";
import { VIDEO_TYPE_KEYS } from "@/lib/constants/content";
import { SCRIPT_STATUS_KEYS } from "@/lib/constants/scripts";

const text = (max: number, label: string) =>
  z
    .string()
    .trim()
    .max(max, `${label} must be ${max} characters or fewer`)
    .transform((v) => v || null);

export const scriptMetaSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Title is required")
    .max(160, "Title must be 160 characters or fewer"),
  brand_id: z.string().uuid("Choose a brand"),
  content_item_id: z.string().uuid().nullable(),
  video_type: z.enum(VIDEO_TYPE_KEYS).nullable(),
  status: z.enum(SCRIPT_STATUS_KEYS),
  estimated_duration_sec: z
    .number()
    .int("Duration must be whole seconds")
    .min(0, "Duration cannot be negative")
    .max(86400, "Duration is too long")
    .nullable(),
  tags: z
    .array(z.string().min(1).max(30, "Each tag must be 30 characters or fewer"))
    .max(20, "Use 20 tags or fewer"),
});

export const scriptRevisionSchema = z.object({
  hook: text(2000, "Hook"),
  body: text(50000, "Script"),
  closing: text(2000, "Closing message"),
  cta: text(1000, "Call to action"),
  filming_notes: text(5000, "Filming notes"),
  caption: text(5000, "Caption"),
  hashtags: text(1000, "Hashtags"),
});

export const platformCopySchema = z.object({
  title: text(300, "Title"),
  description: text(5000, "Description"),
});

export type RevisionContent = z.infer<typeof scriptRevisionSchema>;
