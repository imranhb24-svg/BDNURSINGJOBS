-- ============================================================
-- BDNURSINGJOBS: সাইট সেটিং (CMS ধাপ ১)
-- Supabase SQL Editor-এ একবার চালান। আবার চালালেও ক্ষতি নেই।
-- নতুন টেবিল: site_settings। চাকরির টেবিলে একটি নতুন ঘর: is_featured।
-- আগের কোনো তথ্য মুছে যায় না বা বদলায় না।
-- ============================================================

create table if not exists public.site_settings (
  key text primary key check (key ~ '^[a-z_]{2,40}$'),
  value jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.site_settings enable row level security;

revoke all on public.site_settings from anon;
grant select on public.site_settings to anon;
grant all on public.site_settings to authenticated;

drop policy if exists "public read site_settings" on public.site_settings;
drop policy if exists "admin write site_settings" on public.site_settings;
create policy "public read site_settings" on public.site_settings for select to anon, authenticated using (true);
create policy "admin write site_settings" on public.site_settings for all to authenticated using (true) with check (true);

alter table public.jobs add column if not exists is_featured boolean not null default false;
