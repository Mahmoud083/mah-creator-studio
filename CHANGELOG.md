# Changelog

Progress is recorded phase by phase. Each phase is also tagged in Git (`v0.1.0`, `v0.2.0`, ...),
so you can browse the code exactly as it was at the end of that phase.

## Phase 3c - Reflections (v0.9.0)
- **Reflections manager** in the dashboard: write in Markdown with a live preview and reading time,
  save as draft or publish, choose the publication date, add tags, a summary, an optional brand and a
  cover image, and delete with confirmation.
- **SEO fields** (title and description) per article, used for the page title, description and
  social-share data on the article page.
- **Public Reflections** list (newest first, tag filter) and article pages in a calm serif reading
  layout. The home page shows the latest reflections.
- New `articles` table. Visitors can only read published articles, and none tied to an inactive
  brand, enforced by row-level security as well as in the queries.
- The publication date does not schedule posts: a published article is visible immediately.

## Phase 3b - Portfolio (v0.8.0)
- **Projects manager** in the dashboard: create, edit, publish or keep as draft, feature, and delete
  (with confirmation). Each project has a brand, type (artwork, 3D render, video, other), tags,
  Markdown description, an optional video link, a cover image and a gallery.
- **Gallery** uploads go straight to storage with size and type checks, each image has a description
  for screen readers, can be reordered, and is removed from storage when deleted.
- **Video embeds** accept YouTube and Vimeo links only. Anything else is rejected and never embedded.
  YouTube plays through the privacy-enhanced domain and only loads on the project page.
- **Public Portfolio** page with search, brand, type and tag filters, and a page per project.
- **Home and brand pages** now show featured and recent work.
- New tables `projects` and `project_images`. Visitors can only read published projects of active
  brands, enforced by row-level security as well as in the queries.
- Draft projects stay hidden from the site, but their images live in the public bucket, so anyone
  holding an exact image link can open it.

## Phase 3a - Public website: home, about, brands, contact (v0.7.0)
- Public site with its own layout: sticky header, responsive menu, footer, dark and light themes.
- **Home** with an editable headline and introduction, brand cards, and public social links.
- **About** with Markdown text edited from the dashboard. Markdown is rendered as safe React
  elements, never raw HTML, and images are not shown.
- **Brands** list and a page per brand with cover, logo, accent colour, description and social links.
- **Contact** shows only what has been filled in. Nothing personal is shown by default.
- New dashboard page **Site** for editing the home, about and contact text.
- Public pages read data as an anonymous visitor, so previewing while signed in shows what everyone sees.
  Inactive brands and non-public social links never appear.
- Custom 404 page. Portfolio and Reflections follow in Phases 3b and 3c.

## Phase 2b-3 - Goals and dashboard overview (v0.6.0)
- **Goals:** repeating targets such as "five Shorts per week", optionally limited to a brand, platform
  or content type, with weekly, two-weekly, four-weekly or custom periods.
- Progress is counted from calendar entries marked Published (distinct videos per period), so there
  is nothing extra to keep up to date. Each period starts fresh. No streaks, no failure states.
- **Dashboard overview** with real numbers: published this week, planned this week, draft scripts,
  items in production, goal progress, upcoming scheduled content, recently updated work, quick
  actions, and a brand filter.
- Dates on the overview and goals follow the browser's local date, with the week start from the profile.
- New `goals` table, owner-only. Pull request template added under `.github`.

## Phase 2b-2 - AI prompt helper and calendar (v0.5.0)
- **Prompt helper** inside every script: builds a ready-to-paste prompt from the brand, video type,
  language and tone, and parses a pasted AI reply (HOOK, SCRIPT, CLOSING, CTA, ...) back into the
  script fields. It never contacts an AI service.
- **Content calendar** with month and week views, brand and platform filters, click-to-schedule,
  edit and delete with confirmation, and pipeline due dates shown as markers.
- New `publishing_schedules` table (one entry per item per platform), owner-only.
- Week start follows the profile setting (Monday by default).
- Unit tests for the reply parser were run during development; automated tests are planned.

## Phase 2b-1 - Script library (v0.4.0)
- Scripts with hook, full script, closing message, optional call to action, filming notes, caption,
  hashtags, video type, duration, tags and status.
- **Immutable revision history:** a new revision is saved only when the writing changes, and any
  revision can be loaded back into the editor.
- Platform-specific titles and descriptions, linking to a pipeline item (several scripts per idea),
  duplicate, archive, and search over titles, tags and hooks.
- New tables: `scripts`, `script_revisions` (insert-only), `script_platform_copy`.

## Phase 2a - Content pipeline (v0.3.0)
- Seven-stage Kanban board: Idea, Scripting, Ready to Film, Filming, Editing, Scheduled, Published.
- Drag and drop (mouse, touch and keyboard) with order stored as decimal positions, so a move
  updates a single row.
- Create, edit, archive and delete (with confirmation), priorities, due dates, notes, platforms,
  brand and platform filters.
- New tables: `content_items`, `content_item_platforms`.

## Phase 1b - Database and brand management (v0.2.0)
- Database foundation: profiles, brands, platforms, social accounts, site settings.
- **Admin bootstrap and owner role**, with row-level security on every table.
- `requireOwner()` server-side guard on the dashboard and every Server Action.
- Public and private storage buckets with size and type limits.
- Brand management: details, accent colour, logo and cover upload, social links, active status.
- Versioned SQL migrations.

## Phase 1a - Foundation (v0.1.0)
- Next.js, TypeScript, Tailwind and shadcn/ui project with a dark-first design system and light mode.
- Email and password authentication with signups disabled.
- Protected dashboard shell with responsive navigation. Unbuilt sections are labelled "Soon".
