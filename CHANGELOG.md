# Changelog

Progress is recorded phase by phase. Each phase is also tagged in Git (`v0.1.0`, `v0.2.0`, ...),
so you can browse the code exactly as it was at the end of that phase.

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
