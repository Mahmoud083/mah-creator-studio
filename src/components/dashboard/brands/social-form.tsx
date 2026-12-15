"use client";

import { useActionState } from "react";
import { saveSocialAccounts, type FormState } from "@/lib/actions/brands";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type Platform = { id: string; label: string };
type Account = { handle: string | null; url: string | null; is_public: boolean };

export function SocialForm({
  brandId,
  platforms,
  accounts,
}: {
  brandId: string;
  platforms: Platform[];
  accounts: Record<string, Account>;
}) {
  const [state, formAction, pending] = useActionState<FormState, FormData>(
    saveSocialAccounts.bind(null, brandId),
    {},
  );

  return (
    <form action={formAction} className="space-y-6">
      {platforms.map((p) => {
        const a = accounts[p.id];
        return (
          <fieldset key={p.id} className="space-y-3 rounded-lg border border-border p-4">
            <legend className="px-1 text-sm font-medium">{p.label}</legend>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor={`handle_${p.id}`}>Handle</Label>
                <Input
                  id={`handle_${p.id}`}
                  name={`handle_${p.id}`}
                  defaultValue={a?.handle ?? ""}
                  maxLength={80}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor={`url_${p.id}`}>Profile URL</Label>
                <Input
                  id={`url_${p.id}`}
                  name={`url_${p.id}`}
                  type="url"
                  placeholder="https://"
                  defaultValue={a?.url ?? ""}
                  maxLength={300}
                />
              </div>
            </div>
            <div className="flex items-center gap-2">
              <input
                id={`public_${p.id}`}
                name={`public_${p.id}`}
                type="checkbox"
                defaultChecked={a?.is_public ?? true}
                className="size-4"
              />
              <Label htmlFor={`public_${p.id}`}>Show on the public site</Label>
            </div>
          </fieldset>
        );
      })}
      <p className="text-xs text-muted-foreground">
        Leave both fields empty to remove an account.
      </p>
      {state.error && (
        <p role="alert" className="text-sm text-destructive">
          {state.error}
        </p>
      )}
      {state.ok && (
        <p role="status" className="text-sm text-muted-foreground">
          Saved.
        </p>
      )}
      <Button type="submit" disabled={pending}>
        {pending ? "Saving…" : "Save social links"}
      </Button>
    </form>
  );
}