-- ============================================================
-- BDNURSINGJOBS সাইট আপডেট (Supabase SQL Editor-এ একবার চালান; আবার চালালেও ক্ষতি নেই)
--   ১. চাকরির নতুন কলাম: পদসংখ্যা, শিক্ষাগত যোগ্যতা, আবেদন প্রক্রিয়া
--   ২. নিউজের ছবি আপলোডের জন্য পাবলিক স্টোরেজ বাকেট (news-images)
--   ৩. MCQ: ব্যাক বাটনে বের হলে অসমাপ্ত চেষ্টা বাতিল (abandon_mcq_attempt)
-- কোনো আগের তথ্য মুছে যায় না।
-- ============================================================

-- ১. চাকরি
alter table public.jobs add column if not exists vacancies text;
alter table public.jobs add column if not exists qualification text;
alter table public.jobs add column if not exists how_to_apply text;

-- ২. নিউজ ছবির বাকেট (সবাই ছবি দেখতে পাবে, শুধু লগইন করা অ্যাডমিন আপলোড/মুছতে পারবে)
insert into storage.buckets (id, name, public)
values ('news-images', 'news-images', true)
on conflict (id) do update set public = true;

drop policy if exists "news images public read" on storage.objects;
create policy "news images public read" on storage.objects for select to public
  using (bucket_id = 'news-images');

drop policy if exists "news images admin insert" on storage.objects;
create policy "news images admin insert" on storage.objects for insert to authenticated
  with check (bucket_id = 'news-images');

drop policy if exists "news images admin update" on storage.objects;
create policy "news images admin update" on storage.objects for update to authenticated
  using (bucket_id = 'news-images') with check (bucket_id = 'news-images');

drop policy if exists "news images admin delete" on storage.objects;
create policy "news images admin delete" on storage.objects for delete to authenticated
  using (bucket_id = 'news-images');

-- ৩. MCQ: চলমান (অসমাপ্ত) চেষ্টা বাতিল। শুধু নিজের id + token থাকলে এবং জমা দেওয়া হয়নি এমন চেষ্টাই মুছে।
create or replace function public.abandon_mcq_attempt(p_attempt uuid, p_token uuid)
returns boolean language plpgsql security definer set search_path = public, pg_temp as $$
declare n int;
begin
  delete from public.exam_attempts where id = p_attempt and token = p_token and status = 'in_progress';
  get diagnostics n = row_count;
  return n > 0;
end $$;
revoke all on function public.abandon_mcq_attempt(uuid, uuid) from public;
grant execute on function public.abandon_mcq_attempt(uuid, uuid) to anon, authenticated;

-- ৪. চাকরির কার্ডে প্রতিষ্ঠানের লোগো (ঐচ্ছিক; খালি থাকলে আইকন দেখায়)
alter table public.jobs add column if not exists logo_url text;
