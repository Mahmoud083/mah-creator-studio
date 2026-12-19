# Roadmap

- [x] **Phase 1a** - Foundation: setup, design system, authentication, protected shell
- [x] **Phase 1b** - Database, row-level security, owner role, brand management, image upload
- [x] **Phase 2a** - Content pipeline (Kanban)
- [x] **Phase 2b-1** - Script library
- [x] **Phase 2b-2** - AI prompt helper and content calendar
- [x] **Phase 2b-3** - Weekly goals and the dashboard overview
- [x] **Phase 3a** - Public website: home, about, brands, contact, and the dashboard page to edit them
- [x] **Phase 3b** - Portfolio: projects, gallery, video embeds, search and filters
- [x] **Phase 3c** - Reflections: blog with Markdown, drafts, tags and SEO
- [ ] **Phase 4** - Media library, manual analytics, reflection journal, full goals page
- [ ] **Phase 5** - Security review, accessibility, performance, automated tests, deployment

## Known gaps

- No automated tests yet. Planned: Vitest for validators and logic, pgTAP for database security
  policies, Playwright for sign-in and route protection.
- Script search covers titles, tags and hooks, not full script text.
- Marking a calendar entry as published does not move the pipeline card.
- "Recently updated" on the overview is based on last-changed times, so deletions are not shown.
- Public pages are rendered on each request. Caching and per-brand page titles are planned for the performance pass.
- Gallery images of draft projects are reachable by direct link, because they share the public bucket.
- A missing project, brand or article page shows "Page not found" with a `noindex` tag but still answers with HTTP 200, because the response starts streaming before the lookup finishes. To be revisited in the performance pass.
- Not deployed yet. Runs locally against a hosted Supabase project.
