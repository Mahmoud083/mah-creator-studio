-- ============ Publishing schedule (internal planning only) ============
create table public.publishing_schedules (
  id uuid primary key default gen_random_uuid(),
  content_item_id uuid not null references public.content_items(id) on delete cascade,
  platform_id uuid not null references public.platforms(id) on delete restrict,
  scheduled_on date not null,
  scheduled_time time,
  status text not null default 'planned' check (status in ('planned', 'published', 'skipped')),
  published_on date,
  external_url text check (external_url is null or (char_length(external_url) <= 500 and external_url ~* '^https?://')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (content_item_id, platform_id)
);
create index publishing_schedules_date_idx on public.publishing_schedules (scheduled_on);
create index publishing_schedules_platform_idx on public.publishing_schedules (platform_id);
create trigger publishing_schedules_updated_at before update on public.publishing_schedules
  for each row execute function public.set_updated_at();

alter table public.publishing_schedules enable row level security;
revoke all on public.publishing_schedules from anon;
grant select, insert, update, delete on public.publishing_schedules to authenticated;
create policy "owner all" on public.publishing_schedules for all to authenticated
  using (public.is_owner()) with check (public.is_owner());
