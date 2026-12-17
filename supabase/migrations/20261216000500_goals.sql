-- ============ Goals (progress is counted from the calendar, never stored) ============
create table public.goals (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 120),
  brand_id uuid references public.brands(id) on delete cascade,
  platform_id uuid references public.platforms(id) on delete cascade,
  video_type text check (video_type is null or video_type in ('short', 'long_form', 'post', 'other')),
  target_count integer not null check (target_count between 1 and 1000),
  period_days integer not null check (period_days between 1 and 365),
  start_date date not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index goals_active_idx on public.goals (is_active);
create trigger goals_updated_at before update on public.goals
  for each row execute function public.set_updated_at();

alter table public.goals enable row level security;
revoke all on public.goals from anon;
grant select, insert, update, delete on public.goals to authenticated;
create policy "owner all" on public.goals for all to authenticated
  using (public.is_owner()) with check (public.is_owner());
