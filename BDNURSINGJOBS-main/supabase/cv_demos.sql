-- ============================================================
-- BDNURSINGJOBS CV ও ক্যারিয়ার সার্ভিস — ডেমো গ্যালারি
-- Supabase SQL Editor-এ একবার চালান (আবার চালালেও পুরোনো তথ্য মুছে না)।
-- নিরাপত্তা: RLS চালু। ভিজিটর (anon) শুধু প্রকাশিত (is_published) ডেমো পড়তে পারে।
-- লিখতে/মুছতে পারে শুধু লগইন করা অ্যাডমিন (authenticated) — বিজ্ঞাপন সিস্টেমের মতোই।
-- ⚠ Authentication → Providers → Email-এ "Allow new users to sign up" বন্ধ রাখুন।
-- ============================================================

create table if not exists public.cv_demos (
  id uuid primary key default gen_random_uuid(),
  category text not null check (category in ('cv_creation','cv_review','cover_letter','job_application')),
  title text not null check (char_length(title) between 1 and 160),
  description text check (description is null or char_length(description) <= 600),
  thumb_url text check (thumb_url is null or thumb_url ~* '^https://'),
  thumb_path text,
  image_url text check (image_url is null or image_url ~* '^https://'),
  image_path text,
  before_url text check (before_url is null or before_url ~* '^https://'),   -- CV রিভিউ: "আগের" CV
  before_path text,
  pdf_url text check (pdf_url is null or pdf_url ~* '^https://'),
  pdf_path text,
  sort_order int not null default 0,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint cv_demos_has_media check (thumb_url is not null or image_url is not null or pdf_url is not null)
);
create index if not exists cv_demos_list_idx on public.cv_demos(category, sort_order, created_at desc) where is_published;

alter table public.cv_demos enable row level security;
revoke all on public.cv_demos from anon;
grant select on public.cv_demos to anon;

drop policy if exists "cv_demos public read" on public.cv_demos;
create policy "cv_demos public read" on public.cv_demos for select to anon using (is_published);
drop policy if exists "cv_demos admin all" on public.cv_demos;
create policy "cv_demos admin all" on public.cv_demos for all to authenticated using (true) with check (true);

-- স্টোরেজ বাকেট (পাবলিক পড়া, শুধু অ্যাডমিন লেখা)। সার্ভারেও সাইজ ও ফাইলের ধরন সীমাবদ্ধ: ১০ MB; JPG/PNG/WEBP/PDF।
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('cv-demos', 'cv-demos', true, 10485760, array['image/jpeg','image/png','image/webp','application/pdf'])
on conflict (id) do update set public = true, file_size_limit = 10485760,
  allowed_mime_types = array['image/jpeg','image/png','image/webp','application/pdf'];

drop policy if exists "cv demos public read" on storage.objects;
create policy "cv demos public read" on storage.objects for select to public using (bucket_id = 'cv-demos');
drop policy if exists "cv demos admin insert" on storage.objects;
create policy "cv demos admin insert" on storage.objects for insert to authenticated with check (bucket_id = 'cv-demos');
drop policy if exists "cv demos admin update" on storage.objects;
create policy "cv demos admin update" on storage.objects for update to authenticated using (bucket_id = 'cv-demos') with check (bucket_id = 'cv-demos');
drop policy if exists "cv demos admin delete" on storage.objects;
create policy "cv demos admin delete" on storage.objects for delete to authenticated using (bucket_id = 'cv-demos');
