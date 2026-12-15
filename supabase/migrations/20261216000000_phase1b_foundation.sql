-- ============ Helpers ============
create or replace function public.set_updated_at()
returns trigger language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end $$;

-- ============ Profiles ============
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  role text not null default 'none' check (role in ('none', 'owner')),
  timezone text not null default 'UTC',
  week_starts_on smallint not null default 1 check (week_starts_on in (0, 1)),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Every new auth user gets a powerless profile (role 'none').
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id) values (new.id) on conflict do nothing;
  return new;
end $$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Backfill: your existing user was created before this trigger existed.
insert into public.profiles (id)
select id from auth.users
on conflict do nothing;

-- The security check used by every policy.
create or replace function public.is_owner()
returns boolean language sql stable security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and role = 'owner'
  );
$$;

create trigger profiles_updated_at before update on public.profiles
  for each row execute function public.set_updated_at();

alter table public.profiles enable row level security;

-- Users can read their own profile and edit only harmless columns.
-- Nobody can change 'role' through the API.
revoke all on public.profiles from anon, authenticated;
grant select on public.profiles to authenticated;
grant update (display_name, timezone, week_starts_on) on public.profiles to authenticated;

create policy "read own profile" on public.profiles
  for select to authenticated using (id = (select auth.uid()));
create policy "update own profile" on public.profiles
  for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

-- ============ Brands ============
create table public.brands (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9-]+$'),
  name text not null,
  username text,
  description text,
  accent_color text not null default '#8b5cf6' check (accent_color ~ '^#[0-9a-fA-F]{6}$'),
  logo_path text,
  cover_path text,
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger brands_updated_at before update on public.brands
  for each row execute function public.set_updated_at();

-- ============ Platforms ============
create table public.platforms (
  id uuid primary key default gen_random_uuid(),
  key text not null unique check (key ~ '^[a-z0-9_-]+$'),
  label text not null,
  is_enabled boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger platforms_updated_at before update on public.platforms
  for each row execute function public.set_updated_at();

-- ============ Social accounts ============
create table public.social_accounts (
  id uuid primary key default gen_random_uuid(),
  brand_id uuid not null references public.brands(id) on delete cascade,
  platform_id uuid not null references public.platforms(id) on delete restrict,
  handle text,
  url text check (url is null or url ~* '^https?://'),
  is_public boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index social_accounts_brand_idx on public.social_accounts (brand_id);
create trigger social_accounts_updated_at before update on public.social_accounts
  for each row execute function public.set_updated_at();

-- ============ Site settings ============
create table public.site_settings (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  is_public boolean not null default false,
  updated_at timestamptz not null default now()
);
create trigger site_settings_updated_at before update on public.site_settings
  for each row execute function public.set_updated_at();

-- ============ RLS for content tables ============
alter table public.brands enable row level security;
alter table public.platforms enable row level security;
alter table public.social_accounts enable row level security;
alter table public.site_settings enable row level security;

grant select on public.brands, public.platforms, public.social_accounts, public.site_settings to anon;
grant select, insert, update, delete
  on public.brands, public.platforms, public.social_accounts, public.site_settings to authenticated;

-- Owner can do everything.
create policy "owner all" on public.brands for all to authenticated
  using (public.is_owner()) with check (public.is_owner());
create policy "owner all" on public.platforms for all to authenticated
  using (public.is_owner()) with check (public.is_owner());
create policy "owner all" on public.social_accounts for all to authenticated
  using (public.is_owner()) with check (public.is_owner());
create policy "owner all" on public.site_settings for all to authenticated
  using (public.is_owner()) with check (public.is_owner());

-- The public can read only what is meant to be public.
create policy "public read active brands" on public.brands
  for select to anon, authenticated using (is_active);
create policy "public read enabled platforms" on public.platforms
  for select to anon, authenticated using (is_enabled);
create policy "public read public socials" on public.social_accounts
  for select to anon, authenticated using (is_public);
create policy "public read public settings" on public.site_settings
  for select to anon, authenticated using (is_public);

-- ============ Seed data ============
insert into public.platforms (key, label, sort_order) values
  ('youtube', 'YouTube', 1),
  ('instagram', 'Instagram', 2),
  ('tiktok', 'TikTok', 3),
  ('facebook', 'Facebook', 4);

insert into public.brands (slug, name, description, sort_order) values
  ('risewithmah', 'RiseWithMah', 'Self-improvement, discipline and thoughtful reflections.', 1),
  ('itzmahartz', 'ItzMahArtz', 'Traditional and digital drawing, illustration and character art.', 2),
  ('itzmah3d', 'ItzMah3D', '3D artwork, DAZ Studio renders and scenes.', 3),
  ('mahmoud083yt', 'Mahmoud083YT', 'Gaming, YouTube and general creator projects.', 4);

-- ============ Storage ============
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('public-media', 'public-media', true, 5242880,
    array['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif']),
  ('private-media', 'private-media', false, 10485760,
    array['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif'])
on conflict (id) do nothing;

-- Only the owner can list, upload, change or delete files.
-- (Files in the public bucket are still viewable by direct URL.)
create policy "owner manages media" on storage.objects
  for all to authenticated
  using (bucket_id in ('public-media', 'private-media') and public.is_owner())
  with check (bucket_id in ('public-media', 'private-media') and public.is_owner());