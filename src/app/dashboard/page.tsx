import type { Metadata } from "next";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata: Metadata = { title: "Overview" };

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Overview</h1>
        <p className="text-sm text-muted-foreground">
          You&apos;re signed in. Real stats arrive in Phase 2.
        </p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Build status</CardTitle>
          <CardDescription>What exists so far</CardDescription>
        </CardHeader>
        <CardContent className="space-y-1 text-sm text-muted-foreground">
          <p>✓ Authentication and protected dashboard</p>
          <p>✓ Dark/light theme</p>
          <p>Next: database, brand management, image uploads (Phase 1b)</p>
        </CardContent>
      </Card>
    </div>
  );
}