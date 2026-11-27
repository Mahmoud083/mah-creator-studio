import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

/** Verifies the session with Supabase. In Phase 1b this becomes requireOwner(). */
export async function requireUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  return user;
}