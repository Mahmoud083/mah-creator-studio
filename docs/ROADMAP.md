# Roadmap

- [x] **Phase 1a** - Foundation: setup, design system, authentication, protected shell
- [x] **Phase 1b** - Database, row-level security, owner role, brand management, image upload
- [x] **Phase 2a** - Content pipeline (Kanban)
- [x] **Phase 2b-1** - Script library
- [x] **Phase 2b-2** - AI prompt helper and content calendar
- [x] **Phase 2b-3** - Weekly goals and the dashboard overview
- [ ] **Phase 3** - Public website: home, about, brands, portfolio, reflections, contact
- [ ] **Phase 4** - Media library, manual analytics, reflection journal, full goals page
- [ ] **Phase 5** - Security review, accessibility, performance, automated tests, deployment

## Known gaps

- No automated tests yet. Planned: Vitest for validators and logic, pgTAP for database security
  policies, Playwright for sign-in and route protection.
- Script search covers titles, tags and hooks, not full script text.
- Marking a calendar entry as published does not move the pipeline card.
- "Recently updated" on the overview is based on last-changed times, so deletions are not shown.
- Not deployed yet. Runs locally against a hosted Supabase project.
