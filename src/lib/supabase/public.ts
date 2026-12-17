import { createClient } from "@supabase/supabase-js";

/**
 * A client for the public website. It never reads cookies or a session, so it always acts as an
 * anonymous visitor and row-level security decides what it can see. This means previewing the
 * site while signed in shows exactly what everyone else sees.
 */
export function createPublicClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } },
  );
}
