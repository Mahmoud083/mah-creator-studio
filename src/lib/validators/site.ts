import { z } from "zod";

export const heroSchema = z.object({
  headline: z
    .string()
    .trim()
    .min(1, "Headline is required")
    .max(80, "Headline must be 80 characters or fewer"),
  subheadline: z.string().trim().max(240, "Introduction must be 240 characters or fewer"),
});

export const aboutSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Title is required")
    .max(80, "Title must be 80 characters or fewer"),
  body: z.string().trim().max(10000, "About text must be 10000 characters or fewer"),
});

export const contactSchema = z.object({
  intro: z.string().trim().max(500, "Introduction must be 500 characters or fewer"),
  email: z
    .string()
    .trim()
    .max(254, "Email is too long")
    .refine((v) => v === "" || z.string().email().safeParse(v).success, "Enter a valid email address"),
});

export type Hero = z.infer<typeof heroSchema>;
export type About = z.infer<typeof aboutSchema>;
export type Contact = z.infer<typeof contactSchema>;
