import { LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import { logout } from "@/lib/actions/auth";
import { NavLinks } from "./nav-links";

export function Sidebar({ email, onNavigate }: { email: string; onNavigate?: () => void }) {
  return (
    <div className="flex h-full flex-col gap-6 p-4">
      <div className="px-3 pt-2 text-sm font-semibold tracking-tight">Mah Creator Studio</div>
      <div className="flex-1">
        <NavLinks onNavigate={onNavigate} />
      </div>
      <div className="space-y-2 border-t border-border pt-4">
        <p className="truncate px-3 text-xs text-muted-foreground" title={email}>
          {email}
        </p>
        <div className="flex items-center justify-between">
          <form action={logout}>
            <Button type="submit" variant="ghost" size="sm" className="gap-2">
              <LogOut className="size-4" />
              Sign out
            </Button>
          </form>
          <ThemeToggle />
        </div>
      </div>
    </div>
  );
}