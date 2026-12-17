"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireOwner } from "@/lib/auth/require-owner";
import { goalSchema } from "@/lib/validators/goal";

export type ActionResult = { ok?: boolean; error?: string };

const idSchema = z.string().uuid();
const str = (fd: FormData, key: string) => String(fd.get(key) ?? "");

function revalidate() {
  revalidatePath("/dashboard/goals");
  revalidatePath("/dashboard");
}

export async function saveGoal(id: string | null, fd: FormData): Promise<ActionResult> {
  const { supabase } = await requireOwner();
  if (id !== null && !idSchema.safeParse(id).success) return { error: "Invalid goal." };

  const target = Number(str(fd, "target_count"));
  const preset = str(fd, "period_preset");
  const period = Number(preset === "custom" ? str(fd, "period_custom") : preset);
  if (Number.isNaN(target)) return { error: "Target must be a number." };
  if (Number.isNaN(period)) return { error: "Period must be a number of days." };

  const parsed = goalSchema.safeParse({
    title: str(fd, "title"),
    brand_id: str(fd, "brand_id") || null,
    platform_id: str(fd, "platform_id") || null,
    video_type: str(fd, "video_type") || null,
    target_count: target,
    period_days: period,
    start_date: str(fd, "start_date"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const { error } =
    id === null
      ? await supabase.from("goals").insert(parsed.data)
      : await supabase.from("goals").update(parsed.data).eq("id", id);
  if (error) return { error: "Could not save the goal. Please try again." };

  revalidate();
  return { ok: true };
}

export async function setGoalActive(id: string, active: boolean): Promise<ActionResult> {
  const { supabase } = await requireOwner();
  if (!idSchema.safeParse(id).success) return { error: "Invalid goal." };

  const { error } = await supabase
    .from("goals")
    .update({ is_active: active === true })
    .eq("id", id);
  if (error) return { error: "Could not update the goal. Please try again." };

  revalidate();
  return { ok: true };
}

export async function deleteGoal(id: string): Promise<ActionResult> {
  const { supabase } = await requireOwner();
  if (!idSchema.safeParse(id).success) return { error: "Invalid goal." };

  const { error } = await supabase.from("goals").delete().eq("id", id);
  if (error) return { error: "Could not delete the goal. Please try again." };

  revalidate();
  return { ok: true };
}
