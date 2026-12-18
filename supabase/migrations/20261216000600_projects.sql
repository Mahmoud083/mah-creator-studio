-- ============ Portfolio projects ============
create table public.projects (
  id uuid primary key default gen_random_uuid(),
  brand_id uuid not null references public.brands(id) on delete restrict,
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 100),
  title text not null check (char_length(title) between 1 and 120),
  description text check (description is null or char_length(description) <= 10000),
  kind text not null default 'artwork' check (kind in ('artwork', 'render_3d', 'video', 'other')),
  video_url text check (video_url is null or char_length(video_url) <= 300),
  status text not null default 'draft' check (status in ('draft', 'published')),
  is_featured boolean not null default false,
  published_at timestamptz,
  tags text[] not null default '{}' check (cardinality(tags) <= 12),
  cover_path text check (cover_path is null or char_length(cover_path) <= 300),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index projects_status_published_idx on public.projects (status, published_at desc);
create index projects_brand_idx on public.projects (brand_id);
create index projects_tags_idx on public.projects using gin (tags);
create index projects_featured_idx on public.projects (is_featured) where is_featured;
create trigger projects_updated_at before update on public.projects
  for each row execute function public.set_updated_at();

-- ============ Gallery images ============
create table public.project_images (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  path text not null check (char_length(path) <= 300),
  alt_text text check (alt_text is null or char_length(alt_text) <= 200),
  position integer not null default 0,
  created_at timestamptz not null default now()
);
create index project_images_project_idx on public.project_images (project_id, position);

-- ============ Security ============
alter table public.projects enable row level security;
alter table public.project_images enable row level security;

grant select on public.projects, public.project_images to anon;
grant select, insert, update, delete on public.projects, public.project_images to authenticated;

create policy "owner all" on public.projects for all to authenticated
  using (public.is_owner()) with check (public.is_owner());
create policy "owner all" on public.project_images for all to authenticated
  using (public.is_owner()) with check (public.is_owner());

-- Visitors see only published projects whose brand is active.
create policy "public read published projects" on public.projects
  for select to anon, authenticated
  using (
    status = 'published'
    and exists (select 1 from public.brands b where b.id = projects.brand_id and b.is_active)
  );

-- Gallery images follow the visibility of their project (its own row-level security applies here).
create policy "public read gallery of visible projects" on public.project_images
  for select to anon, authenticated
  using (exists (select 1 from public.projects p where p.id = project_images.project_id));
