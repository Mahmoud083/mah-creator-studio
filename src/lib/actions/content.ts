"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireOwner } from "@/lib/auth/require-owner";
import { createClient } from "@/lib/supabase/server";
import { contentItemSchema, moveSchema } from "@/lib/validators/content";

export type ActionResult = { ok?: boolean; error?: string };
type Db = Awaited<ReturnType<typeof createClient>>;

const PIPELINE_PATH = "/dashboard/pipeline";
const idSchema = z.string().uuid();
const str = (fd: FormData, key: string) => String(fd.get(key) ?? "");

function parseItem(fd: FormData) {
  return contentItemSchema.safeParse({
    title: str(fd, "title"),
    brand_id: str(fd, "brand_id"),
    stage: str(fd, "stage") || "idea",
    priority: str(fd, "priority") || "medium",
    video_type: str(fd, "video_type") || null,
    due_date: str(fd, "due_date") || null,
    notes: str(fd, "notes"),
    platform_ids: fd.getAll("platform_ids").map(String),
  });
}

async function endPosition(supabase: Db, stage: string) {
  const { data } = await supabase
    .from("content_items")
    .select("position")
    .eq("stage", stage)
    .order("position", { ascending: false })
    .limit(1)
    .maybeSingle();
  const last = data as { position: number } | null;
  return (last?.position ?? 0) + 1000;
}

async function setPlatforms(supabase: Db, itemId: string, platformIds: string[]) {
  const message = "Could not save the platforms. Please try again.";
  const { error: deleteError } = await supabase
    .from("content_item_platforms")
    .delete()
    .eq("content_item_id", itemId);
  if (deleteError) return message;
  if (platformIds.length === 0) return null;

  const rows = [...new Set(platformIds)].map((platform_id) => ({
    content_item_id: itemId,
    platform_id,
  }));
  const { error } = await supabase.from("content_item_platforms").insert(rows);
  return error ? message : null;
}

export async function createContentItem(fd: FormData): Promise<ActionResult> {
  const { supabase } = await requireOwner();
  const parsed = parseItem(fd);
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const { platform_ids, ...fields } = parsed.data;
  const position = await endPosition(supabase, fields.stage);

  const { data, error } = await supabase
    .from("content_items")
    .insert({ ...fields, position })
    .select("id")
    .single();
  if (error || !data) return { error: "Could not create the item. Please try again." };

  const id = (data as { id: string }).id;
  const linkError = await setPlatforms(supabase, id, platform_ids);
  if (linkError) {
    await supabase.from("content_items").delete().eq("id", id);
    return { error: linkError };
  }

  revalidatePath(PIPELINE_PATH);
  return { ok: true };
}

export async function updateContentItem(id: string, fd: FormData): Promise<ActionResult> {
  const { supabase } = await requireOwner();
  if (!idSchema.safeParse(id).success) return { error: "Invalid item." };
  const parsed = parseItem(fd);
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const { platform_ids, ...fields } = parsed.data;

  const { data: current } = await supabase
    .from("content_items")
    .select("stage")
    .eq("id", id)
    .maybeSingle();
  if (!current) return { error: "Item not found." };

  const changes: Record<string, unknown> = { ...fields };
  // Moving to another stage via the form puts the card at the end of that column.
  if ((current as { stage: string }).stage !== fields.stage) {
    changes.position = await endPosition(supabase, fields.stage);
  }

  const { error } = await supabase.from("content_items").update(changes).eq("id", id);
  if (error) return { error: "Could not save the item. Please try again." };

  const linkError = await setPlatforms(supabase, id, platform_ids);
  if (linkError) return { error: linkError };

  revalidatePath(PIPELINE_PATH);
  return { ok: true };
}

export async function moveContentItem(
  id: string,
  stage: string,
  position: number,
): Promise<ActionResult> {
  const { supabase } = await requireOwner();
  const parsed = moveSchema.safeParse({ id, stage, position });
  if (!parsed.success) return { error: "Invalid move." };

  const { error } = await supabase
    .from("content_items")
    .update({ stage: parsed.data.stage, position: parsed.data.position })
    .eq("id", parsed.data.id);
  if (error) return { error: "Could not move the card. It has been put back." };

  revalidatePath(PIPELINE_PATH);
  return { ok: true };
}

export async function setItemArchived(id: string, archived: boolean): Promise<ActionResult> {
  const { supabase } = await requireOwner();
  if (!idSchema.safeParse(id).success) return { error: "Invalid item." };

  const { error } = await supabase
    .from("content_items")
    .update({ is_archived: archived === true })
    .eq("id", id);
  if (error) return { error: "Could not update the item. Please try again." };

  revalidatePath(PIPELINE_PATH);
  return { ok: true };
}

export async function deleteContentItem(id: string): Promise<ActionResult> {
  const { supabase } = await requireOwner();
  if (!idSchema.safeParse(id).success) return { error: "Invalid item." };

  const { error } = await supabase.from("content_items").delete().eq("id", id);
  if (error) return { error: "Could not delete the item. Please try again." };

  revalidatePath(PIPELINE_PATH);
  return { ok: true };
}
