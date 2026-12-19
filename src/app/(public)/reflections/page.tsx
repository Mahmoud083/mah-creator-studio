import type { Metadata } from "next";
import { connection } from "next/server";
import { ReflectionsBrowser } from "@/components/public/reflections-browser";
import { getArticles } from "@/lib/queries/public";
import { createPublicClient } from "@/lib/supabase/public";

export const instant = false;
export const metadata: Metadata = {
  title: "Reflections",
  description: "Personal writing on growth, discipline, creativity and building things.",
};

export default async function ReflectionsPage() {
  await connection();
  const { articles, failed } = await getArticles(createPublicClient());

  return (
    <div className="max-w-3xl space-y-10">
      <div className="space-y-3">
        <h1 className="text-4xl font-semibold tracking-tight">Reflections</h1>
        <p className="text-muted-foreground">
          Personal writing on growth, discipline, creativity and building things.
        </p>
      </div>
      {failed ? (
        <p role="alert" className="text-sm text-destructive">
          Could not load the reflections. Please refresh the page.
        </p>
      ) : (
        <ReflectionsBrowser articles={articles} />
      )}
    </div>
  );
}
