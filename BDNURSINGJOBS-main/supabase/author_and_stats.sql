-- Supabase → SQL Editor-এ একবার চালান
alter table public.news add column if not exists author text;
alter table public.articles add column if not exists author text;
create or replace function public.count_exam_takers() returns bigint
language sql stable security definer set search_path = public as $$
  select count(*) from public.exam_attempts;
$$;
grant execute on function public.count_exam_takers() to anon, authenticated;
notify pgrst, 'reload schema';
