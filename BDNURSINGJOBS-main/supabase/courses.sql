-- ============================================================
-- BDNURSINGJOBS: কোর্স ও স্টাডি ম্যাটেরিয়াল (অ্যাডমিন থেকে ম্যানেজ)
-- Supabase SQL Editor-এ একবার চালান। আবার চালালেও ক্ষতি নেই। আগের কোনো তথ্য বদলায় না।
-- ============================================================
create table if not exists public.courses (
  id bigint generated always as identity primary key,
  title text not null,
  category text,
  summary text,
  body text,
  image_url text,
  link text,
  seo_title text,
  seo_description text,
  canonical_url text,
  share_image_url text,
  is_published boolean not null default false,
  is_featured boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.courses enable row level security;
revoke all on public.courses from anon;
grant select on public.courses to anon;
grant all on public.courses to authenticated;

drop policy if exists "public read courses" on public.courses;
drop policy if exists "admin all courses" on public.courses;
create policy "public read courses" on public.courses for select to anon using (is_published = true);
create policy "admin all courses" on public.courses for all to authenticated using (true) with check (true);
