import { Button } from "@/components/ui/button";
import { logout } from "@/lib/actions/auth";

export default function UnauthorizedPage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col items-start justify-center gap-4 px-6">
      <h1 className="text-2xl font-semibold tracking-tight">Not authorized</h1>
      <p className="text-sm text-muted-foreground">
        This account is signed in but does not have access to the dashboard.
      </p>
      <form action={logout}>
        <Button type="submit" variant="outline">
          Sign out
        </Button>
      </form>
    </main>
  );
}