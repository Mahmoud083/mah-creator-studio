import { z } from "zod";
import { PROJECT_STATUS_KEYS } from "@/lib/constants/projects";

const optionalText = (max: number, label: string) =>
  z
    .string()
    .trim()
    .max(max, `${label} must be ${max} characters or fewer`)
    .transform((v) => v || null);

export const articleSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Title is required")
    .max(160, "Title must be 160 characters or fewer"),
  brand_id: z.string().uuid().nullable(),
  status: z.enum(PROJECT_STATUS_KEYS),
  tags: z
    .array(z.string().min(1).max(30, "Each tag must be 30 characters or fewer"))
    .max(12, "Use 12 tags or fewer"),
  excerpt: optionalText(300, "Summary"),
  body_md: z.string().trim().max(50000, "The article must be 50000 characters or fewer"),
  seo_title: optionalText(70, "SEO title"),
  seo_description: optionalText(160, "SEO description"),
  published_on: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Use a valid publication date")
    .nullable(),
});
