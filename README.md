# Mah Creator Studio

A personal creator platform: a **private dashboard** for planning and managing content across
four creator brands, and (coming) a **public website** that showcases the work.

> **Status:** in active development, built phase by phase. See the [roadmap](docs/ROADMAP.md)
> and the [changelog](CHANGELOG.md).

## What it does today

| Area | Status |
| --- | --- |
| Authentication, owner-only dashboard | Done |
| Brand management (details, logo, cover, social links) | Done |
| Content pipeline (7-stage Kanban, drag and drop) | Done |
| Script library (revisions, platform copy, search, duplicate, archive) | Done |
| AI prompt helper (builds a prompt, parses a pasted reply) | Done |
| Content calendar (month and week, internal planning) | Done |
| Goals and dashboard overview | Done |
| Media library, analytics, journal | Planned |
| Public website: home, about, brands, contact | Done |
| Public website: portfolio (projects, gallery, video embeds, filters) | Done |
| Public website: reflections (Markdown blog, drafts, SEO fields) | Done |
| Automated tests, deployment | Planned |

Two things it deliberately does **not** do: it never posts to social platforms (scheduling is
internal planning), and it never calls an AI service (the prompt helper only prepares text for
you to paste into your own tool). Analytics will be manual entry and clearly labelled as such.

## Tech stack

Next.js (App Router) · TypeScript · Tailwind CSS · shadcn/ui · Supabase (PostgreSQL, Auth,
Storage) · dnd-kit · Zod · pnpm

## Security model

- **Three layers.** The proxy redirects signed-out visitors (convenience only). Every dashboard
  page and every Server Action re-checks the session and the `owner` role on the server.
  PostgreSQL row-level security is the final enforcement, so a bug in app code cannot expose data.
- **No public signups.** The only account is created by hand, then promoted to owner once with SQL.
  Roles cannot be changed through the API.
- **Private by default.** Scripts, pipeline items, schedules and other working data have no
  public access at all. Public and private media live in separate storage buckets with size and
  type limits.
- **No secret keys in the app.** It uses only the publishable key and the signed-in user's session.
- **Validated input.** Forms are validated with Zod on the server, and the database repeats the
  important limits as constraints.

More detail in [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Getting started

**Prerequisites:** Node.js (LTS), pnpm, Git, and a free [Supabase](https://supabase.com) account.

1. **Clone and install**
   ```bash
   git clone https://github.com/Mahmoud083/mah-creator-studio.git
   cd mah-creator-studio
   pnpm install
   ```
2. **Create a Supabase project**, then in *Authentication -> Sign In / Providers* turn **off**
   "Allow new users to sign up".
3. **Environment variables**
   ```bash
   cp .env.example .env.local
   ```
   Fill in your project URL and **publishable** key. Never use the secret key.
4. **Create the database.** In the Supabase *SQL Editor*, run the files in
   [`supabase/migrations`](supabase/migrations) **in filename order**, one at a time:
   ```
   20261216000000_phase1b_foundation.sql
   20261216000100_social_unique.sql
   20261216000200_content_items.sql
   20261216000300_scripts.sql
   20261216000400_publishing_schedules.sql
   20261216000500_goals.sql
   20261216000600_projects.sql
   20261216000700_articles.sql
   ```
5. **Create your login.** In *Authentication -> Users*, add a user (tick **Auto Confirm User**).
   Then promote it to owner, once:
   ```sql
   update public.profiles
   set role = 'owner'
   where id = (select id from auth.users where email = 'you@example.com');
   ```
6. **Run it**
   ```bash
   pnpm dev
   ```
   Open <http://localhost:3000> and sign in at `/login`.

### Useful commands

```bash
pnpm dev     # development server
pnpm lint    # ESLint
pnpm build   # production build (run this before every commit)
```

## Project structure

```
src/
  app/                 routes: public site, /login, /dashboard/* (overview, pipeline, scripts, calendar, goals, brands)
  components/          UI, grouped by feature (dashboard/pipeline, dashboard/scripts, ...)
  lib/
    actions/           Server Actions (all writes), each guarded by requireOwner()
    auth/              requireOwner() - the server-side security check
    constants/         shared stage, status and type lists
    supabase/          server, browser and proxy clients
    validators/        Zod schemas
supabase/migrations/   versioned SQL for the database
docs/                  architecture notes and roadmap
```

## License

No license has been chosen yet. All rights reserved for now.
