"use server";

import { revalidatePath } from "next/cache";
import { requireOwner } from "@/lib/auth/require-owner";
import { aboutSchema, contactSchema, heroSchema } from "@/lib/validators/site";

export type ActionResult = { ok?: boolean; error?: string };

export async function saveSiteContent(section: string, fd: FormData): Promise<ActionResult> {
  const { supabase } = await requireOwner();

  const raw: Record<string, string> = {};
  for (const [key, value] of fd.entries()) raw[key] = String(value);

  let parsed;
  if (section === "hero") parsed = heroSchema.safeParse(raw);
  else if (section === "about") parsed = aboutSchema.safeParse(raw);
  else if (section === "contact") parsed = contactSchema.safeParse(raw);
  else return { error: "Unknown section." };

  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const { error } = await supabase
    .from("site_settings")
    .upsert({ key: section, value: parsed.data, is_public: true }, { onConflict: "key" });
  if (error) return { error: "Could not save. Please try again." };

  revalidatePath("/", "layout");
  return { ok: true };
}
