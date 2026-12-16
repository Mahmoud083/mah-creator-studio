-- ============ Content items (Kanban cards) ============
create table public.content_items (
  id uuid primary key default gen_random_uuid(),
  brand_id uuid not null references public.brands(id) on delete restrict,
  title text not null check (char_length(title) between 1 and 160),
  notes text check (notes is null or char_length(notes) <= 5000),
  stage text not null default 'idea' check (stage in
    ('idea', 'scripting', 'ready_to_film', 'filming', 'editing', 'scheduled', 'published')),
  position double precision not null default 0,
  priority text not null default 'medium' check (priority in ('low', 'medium', 'high')),
  due_date date,
  video_type text check (video_type is null or video_type in ('short', 'long_form', 'post', 'other')),
  is_archived boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index content_items_stage_position_idx on public.content_items (stage, position);
create index content_items_brand_idx on public.content_items (brand_id);
create index content_items_due_idx on public.content_items (due_date) where due_date is not null;
create trigger content_items_updated_at before update on public.content_items
  for each row execute function public.set_updated_at();

-- ============ Platforms per item (many-to-many) ============
create table public.content_item_platforms (
  content_item_id uuid not null references public.content_items(id) on delete cascade,
  platform_id uuid not null references public.platforms(id) on delete restrict,
  primary key (content_item_id, platform_id)
);
create index content_item_platforms_platform_idx on public.content_item_platforms (platform_id);

-- ============ Security: owner only, nothing for anonymous visitors ============
alter table public.content_items enable row level security;
alter table public.content_item_platforms enable row level security;

revoke all on public.content_items, public.content_item_platforms from anon;
grant select, insert, update, delete
  on public.content_items, public.content_item_platforms to authenticated;

create policy "owner all" on public.content_items for all to authenticated
  using (public.is_owner()) with check (public.is_owner());
create policy "owner all" on public.content_item_platforms for all to authenticated
  using (public.is_owner()) with check (public.is_owner());
