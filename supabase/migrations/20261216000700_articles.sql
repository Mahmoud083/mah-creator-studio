-- ============ Reflections (blog articles) ============
create table public.articles (
  id uuid primary key default gen_random_uuid(),
  brand_id uuid references public.brands(id) on delete set null,
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 100),
  title text not null check (char_length(title) between 1 and 160),
  excerpt text check (excerpt is null or char_length(excerpt) <= 300),
  body_md text not null default '' check (char_length(body_md) <= 50000),
  cover_path text check (cover_path is null or char_length(cover_path) <= 300),
  status text not null default 'draft' check (status in ('draft', 'published')),
  published_at timestamptz,
  seo_title text check (seo_title is null or char_length(seo_title) <= 70),
  seo_description text check (seo_description is null or char_length(seo_description) <= 160),
  tags text[] not null default '{}' check (cardinality(tags) <= 12),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index articles_status_published_idx on public.articles (status, published_at desc);
create index articles_tags_idx on public.articles using gin (tags);
create trigger articles_updated_at before update on public.articles
  for each row execute function public.set_updated_at();

alter table public.articles enable row level security;
grant select on public.articles to anon;
grant select, insert, update, delete on public.articles to authenticated;

create policy "owner all" on public.articles for all to authenticated
  using (public.is_owner()) with check (public.is_owner());

-- Visitors see only published articles, and not those tied to an inactive brand.
create policy "public read published articles" on public.articles
  for select to anon, authenticated
  using (
    status = 'published'
    and (
      brand_id is null
      or exists (select 1 from public.brands b where b.id = articles.brand_id and b.is_active)
    )
  );
