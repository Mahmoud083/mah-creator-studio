import { z } from "zod";

export const brandSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(80, "Name is too long"),
  username: z
    .string()
    .trim()
    .max(60, "Username is too long")
    .transform((v) => v || null),
  description: z
    .string()
    .trim()
    .max(1000, "Description must be 1000 characters or fewer")
    .transform((v) => v || null),
  accent_color: z.string().regex(/^#[0-9a-fA-F]{6}$/, "Use a hex color like #8b5cf6"),
  is_active: z.boolean(),
});

export const socialSchema = z.object({
  handle: z
    .string()
    .trim()
    .max(80, "Handle is too long")
    .transform((v) => v || null),
  url: z
    .string()
    .trim()
    .max(300, "URL is too long")
    .refine((v) => v === "" || /^https?:\/\//i.test(v), "URL must start with http:// or https://")
    .transform((v) => v || null),
  is_public: z.boolean(),
});