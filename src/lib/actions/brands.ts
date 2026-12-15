"use server";

import { revalidatePath } from "next/cache";
import { requireOwner } from "@/lib/auth/require-owner";
import { brandSchema, socialSchema } from "@/lib/validators/brand";

export type FormState = { ok?: boolean; error?: string };

const str = (fd: FormData, key: string) => String(fd.get(key) ?? "");

export async function updateBrand(
  brandId: string,
  _prev: FormState,
  fd: FormData,
): Promise<FormState> {
  const { supabase } = await requireOwner();
  const parsed = brandSchema.safeParse({
    name: str(fd, "name"),
    username: str(fd, "username"),
    description: str(fd, "description"),
    accent_color: str(fd, "accent_color"),
    is_active: fd.get("is_active") === "on",
  });
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const { error } = await supabase.from("brands").update(parsed.data).eq("id", brandId);
  if (error) return { error: "Could not save the brand. Please try again." };

  revalidatePath("/dashboard/brands");
  return { ok: true };
}

export async function setBrandImage(
  brandId: string,
  kind: "logo" | "cover",
  path: string,
): Promise<FormState> {
  const { supabase } = await requireOwner();

  if (kind !== "logo" && kind !== "cover") return { error: "Invalid image type." };
  if (!path.startsWith(`brands/${brandId}/${kind}-`) || path.includes("..")) {
    return { error: "Invalid file path." };
  }

  const { data } = await supabase
    .from("brands")
    .select("logo_path, cover_path")
    .eq("id", brandId)
    .maybeSingle();
  const current = data as { logo_path: string | null; cover_path: string | null } | null;
  const previous = current ? (kind === "logo" ? current.logo_path : current.cover_path) : null;

  const column = kind === "logo" ? "logo_path" : "cover_path";
  const { error } = await supabase
    .from("brands")
    .update({ [column]: path })
    .eq("id", brandId);
  if (error) return { error: "Could not save the image." };

  // Clean up the file this one replaces.
  if (previous && previous !== path) {
    await supabase.storage.from("public-media").remove([previous]);
  }

  revalidatePath("/dashboard/brands");
  return { ok: true };
}

export async function saveSocialAccounts(
  brandId: string,
  _prev: FormState,
  fd: FormData,
): Promise<FormState> {
  const { supabase } = await requireOwner();

  const { data } = await supabase.from("platforms").select("id, label");
  const platforms = (data ?? []) as { id: string; label: string }[];

  for (const p of platforms) {
    const parsed = socialSchema.safeParse({
      handle: str(fd, `handle_${p.id}`),
      url: str(fd, `url_${p.id}`),
      is_public: fd.get(`public_${p.id}`) === "on",
    });
    if (!parsed.success) return { error: `${p.label}: ${parsed.error.issues[0].message}` };

    const { handle, url, is_public } = parsed.data;
    if (!handle && !url) {
      await supabase
        .from("social_accounts")
        .delete()
        .eq("brand_id", brandId)
        .eq("platform_id", p.id);
    } else {
      const { error } = await supabase
        .from("social_accounts")
        .upsert(
          { brand_id: brandId, platform_id: p.id, handle, url, is_public },
          { onConflict: "brand_id,platform_id" },
        );
      if (error) return { error: `Could not save ${p.label}. Please try again.` };
    }
  }

  revalidatePath("/dashboard/brands");
  return { ok: true };
}