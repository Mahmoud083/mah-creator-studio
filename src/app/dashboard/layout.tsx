import { Suspense } from "react";
import { requireOwner } from "@/lib/auth/require-owner";
import { MobileNav } from "@/components/dashboard/mobile-nav";
import { Sidebar } from "@/components/dashboard/sidebar";
export const instant = false;

async function DashboardShell({ children }: { children: React.ReactNode }) {
  const { user } = await requireOwner();
  const email = user.email ?? "";

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[16rem_1fr]">
      <aside className="sticky top-0 hidden h-screen border-r border-border lg:block">
        <Sidebar email={email} />
      </aside>
      <div className="min-w-0">
        <MobileNav email={email} />
        <main className="mx-auto max-w-5xl p-6 lg:p-10">{children}</main>
      </div>
    </div>
  );
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<div className="min-h-screen" aria-busy="true" />}>
      <DashboardShell>{children}</DashboardShell>
    </Suspense>
  );
}