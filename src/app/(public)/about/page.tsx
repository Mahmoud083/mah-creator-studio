import type { Metadata } from "next";
import { connection } from "next/server";
import { Markdown } from "@/components/public/markdown";
import { getSiteSettings } from "@/lib/queries/public";
import { createPublicClient } from "@/lib/supabase/public";

export const instant = false;
export const metadata: Metadata = { title: "About" };

export default async function AboutPage() {
  await connection();
  const { about } = await getSiteSettings(createPublicClient());

  return (
    <article className="max-w-2xl space-y-6">
      <h1 className="text-4xl font-semibold tracking-tight">{about.title}</h1>
      {about.body ? (
        <Markdown>{about.body}</Markdown>
      ) : (
        <p className="text-muted-foreground">This page hasn&apos;t been written yet.</p>
      )}
    </article>
  );
}
