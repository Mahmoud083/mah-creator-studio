import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

export default function Home() {
  return (
    <main className="mx-auto flex min-h-screen max-w-2xl flex-col items-start justify-center gap-6 px-6">
      <p className="text-sm text-muted-foreground">Public site coming in Phase 3</p>
      <h1 className="text-4xl font-semibold tracking-tight">Mah Creator Studio</h1>
      <Link href="/login" className={buttonVariants()}>
        Sign in
      </Link>
    </main>
  );
}