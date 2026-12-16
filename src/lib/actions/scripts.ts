"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireOwner } from "@/lib/auth/require-owner";
import { createClient } from "@/lib/supabase/server";
import {
  platformCopySchema,
  scriptMetaSchema,
  scriptRevisionSchema,
  type RevisionContent,
} from "@/lib/validators/script";

export type ActionResult = { ok?: boolean; error?: string; id?: string };
type Db = Awaited<ReturnType<typeof createClient>>;
type CopyRow = { platform_id: string; title: string | null; description: string | null };
type Copy = { upserts: CopyRow[]; removes: string[] };

const REVISION_KEYS = [
  "hook",
  "body",
  "closing",
  "cta",
  "filming_notes",
  "caption",
  "hashtags",
] as const;
const idSchema = z.string().uuid();
const str = (fd: FormData, key: string) => String(fd.get(key) ?? "");

function revalidate(id?: string) {
  revalidatePath("/dashboard/scripts");
  if (id) revalidatePath(`/dashboard/scripts/${id}`);
}

function parseDuration(fd: FormData): { value: number | null } | { error: string } {
  const min = str(fd, "duration_min").trim();
  const sec = str(fd, "duration_sec").trim();
  if (!min && !sec) return { value: null };
  const total = Number(min || 0) * 60 + Number(sec || 0);
  if (!Number.isInteger(total) || total < 0) {
    return { error: "Duration must be whole, positive numbers." };
  }
  return { value: total };
}

function parseScript(fd: FormData) {
  const duration = parseDuration(fd);
  if ("error" in duration) return { error: duration.error };

  const tags = [
    ...new Set(
      str(fd, "tags")
        .split(",")
        .map((t) => t.trim().toLowerCase().replace(/^#/, ""))
        .filter(Boolean),
    ),
  ];

  const meta = scriptMetaSchema.safeParse({
    title: str(fd, "title"),
    brand_id: str(fd, "brand_id"),
    content_item_id: str(fd, "content_item_id") || null,
    video_type: str(fd, "video_type") || null,
    status: str(fd, "status") || "draft",
    estimated_duration_sec: duration.value,
    tags,
  });
  if (!meta.success) return { error: meta.error.issues[0].message };

  const revision = scriptRevisionSchema.safeParse(
    Object.fromEntries(REVISION_KEYS.map((k) => [k, str(fd, k)])),
  );
  if (!revision.success) return { error: revision.error.issues[0].message };

  return { meta: meta.data, revision: revision.data };
}

async function parseCopy(supabase: Db, fd: FormData): Promise<{ error: string } | Copy> {
  // Only platforms that are enabled appear in the form, so only those are touched.
  const { data } = await supabase.from("platforms").select("id, label").eq("is_enabled", true);
  const platforms = (data ?? []) as { id: string; label: string }[];

  const copy: Copy = { upserts: [], removes: [] };
  for (const p of platforms) {
    const parsed = platformCopySchema.safeParse({
      title: str(fd, `copy_title_${p.id}`),
      description: str(fd, `copy_desc_${p.id}`),
    });
    if (!parsed.success) return { error: `${p.label}: ${parsed.error.issues[0].message}` };
    if (!parsed.data.title && !parsed.data.description) copy.removes.push(p.id);
    else copy.upserts.push({ platform_id: p.id, ...parsed.data });
  }
  return copy;
}

async function saveCopy(supabase: Db, scriptId: string, copy: Copy): Promise<string | null> {
  const message = "Could not save the platform titles and descriptions.";
  if (copy.removes.length > 0) {
    const { error } = await supabase
      .from("script_platform_copy")
      .delete()
      .eq("script_id", scriptId)
      .in("platform_id", copy.removes);
    if (error) return message;
  }
  if (copy.upserts.length > 0) {
    const { error } = await supabase
      .from("script_platform_copy")
      .upsert(
        copy.upserts.map((r) => ({ script_id: scriptId, ...r })),
        { onConflict: "script_id,platform_id" },
      );
    if (error) return message;
  }
  return null;
}

async function latestRevision(supabase: Db, scriptId: string) {
  const { data } = await supabase
    .from("script_revisions")
    .select("revision_number, hook, body, closing, cta, filming_notes, caption, hashtags")
    .eq("script_id", scriptId)
    .order("revision_number", { ascending: false })
    .limit(1)
    .maybeSingle();
  return data as ({ revision_number: number } & RevisionContent) | null;
}

export async function saveScript(id: string | null, fd: FormData): Promise<ActionResult> {
  const { supabase } = await requireOwner();
  if (id !== null && !idSchema.safeParse(id).success) return { error: "Invalid script." };

  const parsed = parseScript(fd);
  if ("error" in parsed) return { error: parsed.error };
  const copy = await parseCopy(supabase, fd);
  if ("error" in copy) return { error: copy.error };

  const { meta, revision } = parsed;

  if (id === null) {
    const { data, error } = await supabase.from("scripts").insert(meta).select("id").single();
    if (error || !data) return { error: "Could not create the script. Please try again." };
    const newId = (data as { id: string }).id;

    const { error: revError } = await supabase
      .from("script_revisions")
      .insert({ script_id: newId, revision_number: 1, ...revision });
    const copyError = revError ? null : await saveCopy(supabase, newId, copy);
    if (revError || copyError) {
      await supabase.from("scripts").delete().eq("id", newId);
      return { error: copyError ?? "Could not create the script. Please try again." };
    }

    revalidate(newId);
    return { ok: true, id: newId };
  }

  const latest = await latestRevision(supabase, id);
  const changed =
    !latest || REVISION_KEYS.some((k) => (latest[k] ?? null) !== (revision[k] ?? null));
  if (changed) {
    const { error } = await supabase.from("script_revisions").insert({
      script_id: id,
      revision_number: (latest?.revision_number ?? 0) + 1,
      ...revision,
    });
    if (error) return { error: "Could not save the script. Reload the page and try again." };
  }

  const { error: metaError } = await supabase.from("scripts").update(meta).eq("id", id);
  if (metaError) return { error: "Could not save the script details. Please try again." };

  const copyError = await saveCopy(supabase, id, copy);
  if (copyError) return { error: copyError };

  revalidate(id);
  return { ok: true, id };
}

export async function duplicateScript(id: string): Promise<ActionResult> {
  const { supabase } = await requireOwner();
  if (!idSchema.safeParse(id).success) return { error: "Invalid script." };

  const { data } = await supabase
    .from("scripts")
    .select("brand_id, content_item_id, title, video_type, estimated_duration_sec, tags")
    .eq("id", id)
    .maybeSingle();
  if (!data) return { error: "Script not found." };
  const source = data as {
    brand_id: string;
    content_item_id: string | null;
    title: string;
    video_type: string | null;
    estimated_duration_sec: number | null;
    tags: string[];
  };

  const { data: created, error } = await supabase
    .from("scripts")
    .insert({ ...source, title: `${source.title} (copy)`.slice(0, 160), status: "draft" })
    .select("id")
    .single();
  if (error || !created) return { error: "Could not duplicate the script." };
  const newId = (created as { id: string }).id;

  const fail = async () => {
    await supabase.from("scripts").delete().eq("id", newId);
    return { error: "Could not duplicate the script." };
  };

  const latest = await latestRevision(supabase, id);
  if (latest) {
    const { revision_number: _n, ...content } = latest;
    void _n;
    const { error: revError } = await supabase
      .from("script_revisions")
      .insert({ script_id: newId, revision_number: 1, ...content });
    if (revError) return fail();
  }

  const { data: copyData } = await supabase
    .from("script_platform_copy")
    .select("platform_id, title, description")
    .eq("script_id", id);
  const copyRows = (copyData ?? []) as CopyRow[];
  if (copyRows.length > 0) {
    const { error: copyError } = await supabase
      .from("script_platform_copy")
      .insert(copyRows.map((r) => ({ script_id: newId, ...r })));
    if (copyError) return fail();
  }

  revalidate(newId);
  return { ok: true, id: newId };
}

export async function setScriptArchived(id: string, archived: boolean): Promise<ActionResult> {
  const { supabase } = await requireOwner();
  if (!idSchema.safeParse(id).success) return { error: "Invalid script." };

  const { error } = await supabase
    .from("scripts")
    .update({ is_archived: archived === true })
    .eq("id", id);
  if (error) return { error: "Could not update the script. Please try again." };

  revalidate(id);
  return { ok: true, id };
}
