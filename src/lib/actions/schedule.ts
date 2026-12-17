"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireOwner } from "@/lib/auth/require-owner";
import { scheduleSchema } from "@/lib/validators/schedule";

export type ActionResult = { ok?: boolean; error?: string };

const idSchema = z.string().uuid();
const str = (fd: FormData, key: string) => String(fd.get(key) ?? "");

export async function saveSchedule(id: string | null, fd: FormData): Promise<ActionResult> {
  const { supabase } = await requireOwner();
  if (id !== null && !idSchema.safeParse(id).success) return { error: "Invalid entry." };

  const parsed = scheduleSchema.safeParse({
    content_item_id: str(fd, "content_item_id"),
    platform_id: str(fd, "platform_id"),
    scheduled_on: str(fd, "scheduled_on"),
    scheduled_time: str(fd, "scheduled_time") || null,
    status: str(fd, "status") || "planned",
    external_url: str(fd, "external_url"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const row = {
    ...parsed.data,
    published_on: parsed.data.status === "published" ? parsed.data.scheduled_on : null,
  };

  const { error } =
    id === null
      ? await supabase.from("publishing_schedules").insert(row)
      : await supabase.from("publishing_schedules").update(row).eq("id", id);

  if (error) {
    if (error.code === "23505") {
      return {
        error: "That item is already scheduled on that platform. Edit the existing entry instead.",
      };
    }
    return { error: "Could not save the schedule entry. Please try again." };
  }

  revalidatePath("/dashboard/calendar");
  return { ok: true };
}

export async function deleteSchedule(id: string): Promise<ActionResult> {
  const { supabase } = await requireOwner();
  if (!idSchema.safeParse(id).success) return { error: "Invalid entry." };

  const { error } = await supabase.from("publishing_schedules").delete().eq("id", id);
  if (error) return { error: "Could not delete the entry. Please try again." };

  revalidatePath("/dashboard/calendar");
  return { ok: true };
}
