-- হোমপেজের পরীক্ষার্থী সংখ্যা: Supabase → SQL Editor-এ একবার চালান
create or replace function public.count_exam_takers() returns bigint
language sql stable security definer set search_path = public as $$
  select count(distinct mobile) from public.exam_attempts;
$$;
grant execute on function public.count_exam_takers() to anon, authenticated;
