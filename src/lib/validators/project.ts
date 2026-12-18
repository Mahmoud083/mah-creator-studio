import { z } from "zod";
import { PROJECT_KIND_KEYS, PROJECT_STATUS_KEYS } from "@/lib/constants/projects";
import { parseVideoUrl } from "@/lib/video";

export const projectSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Title is required")
    .max(120, "Title must be 120 characters or fewer"),
  brand_id: z.string().uuid("Choose a brand"),
  kind: z.enum(PROJECT_KIND_KEYS),
  status: z.enum(PROJECT_STATUS_KEYS),
  is_featured: z.boolean(),
  tags: z
    .array(z.string().min(1).max(30, "Each tag must be 30 characters or fewer"))
    .max(12, "Use 12 tags or fewer"),
  video_url: z
    .string()
    .trim()
    .max(300, "Video link is too long")
    .refine((v) => v === "" || parseVideoUrl(v) !== null, "Use a YouTube or Vimeo link")
    .transform((v) => v || null),
  description: z
    .string()
    .trim()
    .max(10000, "Description must be 10000 characters or fewer")
    .transform((v) => v || null),
});
