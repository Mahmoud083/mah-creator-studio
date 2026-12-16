-- ============ Scripts (metadata) ============
create table public.scripts (
  id uuid primary key default gen_random_uuid(),
  brand_id uuid not null references public.brands(id) on delete restrict,
  content_item_id uuid references public.content_items(id) on delete set null,
  title text not null check (char_length(title) between 1 and 160),
  video_type text check (video_type is null or video_type in ('short', 'long_form', 'post', 'other')),
  status text not null default 'draft' check (status in ('draft', 'ready', 'filmed', 'published')),
  estimated_duration_sec integer check (estimated_duration_sec is null or estimated_duration_sec between 0 and 86400),
  tags text[] not null default '{}' check (cardinality(tags) <= 20),
  is_archived boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index scripts_brand_idx on public.scripts (brand_id);
create index scripts_item_idx on public.scripts (content_item_id);
create index scripts_tags_idx on public.scripts using gin (tags);
create index scripts_updated_idx on public.scripts (updated_at desc);
create trigger scripts_updated_at before update on public.scripts
  for each row execute function public.set_updated_at();

-- ============ Revisions (immutable snapshots of the writing) ============
create table public.script_revisions (
  id uuid primary key default gen_random_uuid(),
  script_id uuid not null references public.scripts(id) on delete cascade,
  revision_number integer not null check (revision_number >= 1),
  hook text check (hook is null or char_length(hook) <= 2000),
  body text check (body is null or char_length(body) <= 50000),
  closing text check (closing is null or char_length(closing) <= 2000),
  cta text check (cta is null or char_length(cta) <= 1000),
  filming_notes text check (filming_notes is null or char_length(filming_notes) <= 5000),
  caption text check (caption is null or char_length(caption) <= 5000),
  hashtags text check (hashtags is null or char_length(hashtags) <= 1000),
  created_at timestamptz not null default now(),
  unique (script_id, revision_number)
);

-- ============ Platform-specific titles and descriptions ============
create table public.script_platform_copy (
  script_id uuid not null references public.scripts(id) on delete cascade,
  platform_id uuid not null references public.platforms(id) on delete restrict,
  title text check (title is null or char_length(title) <= 300),
  description text check (description is null or char_length(description) <= 5000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (script_id, platform_id)
);
create trigger script_platform_copy_updated_at before update on public.script_platform_copy
  for each row execute function public.set_updated_at();

-- ============ Security: owner only ============
alter table public.scripts enable row level security;
alter table public.script_revisions enable row level security;
alter table public.script_platform_copy enable row level security;

revoke all on public.scripts, public.script_revisions, public.script_platform_copy from anon;
grant select, insert, update, delete on public.scripts, public.script_platform_copy to authenticated;
-- Revisions can be read and added, but never edited or deleted directly.
grant select, insert on public.script_revisions to authenticated;

create policy "owner all" on public.scripts for all to authenticated
  using (public.is_owner()) with check (public.is_owner());
create policy "owner all" on public.script_revisions for all to authenticated
  using (public.is_owner()) with check (public.is_owner());
create policy "owner all" on public.script_platform_copy for all to authenticated
  using (public.is_owner()) with check (public.is_owner());
