# Architecture

## Request flow

```
Browser -> Next.js
  |- Public routes (planned): Server Components -> Supabase (publishable key, RLS allows published rows only)
  |- /dashboard: Server Components + Server Actions -> Supabase (user session, RLS allows the owner only)
                                                        |
                                                  Postgres + Auth + Storage
```

## Security layers

1. **Proxy** (`src/proxy.ts`): redirects signed-out visitors. Convenience only, never trusted.
2. **Server guard** (`requireOwner()`): verifies the session with Supabase and checks the `owner`
   role. Called by the dashboard layout and at the top of every Server Action.
3. **Row-level security**: the real enforcement. Private tables allow the owner only and grant
   nothing to the anonymous role. `script_revisions` is insert-only, so history cannot be rewritten.

The service-role key is never used. Public signups are disabled and the first owner is promoted
with a single SQL statement, so nobody can register themselves as an administrator.

## Data model (built so far)

| Table | Purpose |
| --- | --- |
| `profiles` | One row per user, holds the role (`none` or `owner`), timezone and week start |
| `brands`, `platforms`, `social_accounts`, `site_settings` | Brand configuration, public-safe fields only |
| `content_items`, `content_item_platforms` | Pipeline cards and their platforms |
| `scripts`, `script_revisions`, `script_platform_copy` | Script details, immutable writing history, per-platform copy |
| `publishing_schedules` | Internal publishing plan, one entry per item per platform |

## Decisions worth knowing

- **Server Actions for writes**, validated with Zod, instead of a separate API layer: fewer moving parts.
- **Check constraints in the database** repeat the key limits, so bad data is rejected even if app code is wrong.
- **Decimal card positions** in the pipeline: a drag changes one row. A re-spacing step could be added
  if positions ever get too close together.
- **Plain dates for the calendar**, with no timezone conversion, so a video planned for the 20th stays on the 20th.
- **Text columns with check constraints** instead of database enums, so adding a stage or status
  needs a small migration and not an enum rewrite.
- **Cache Components** is enabled in Next.js, so data-reading pages declare themselves per-request.
