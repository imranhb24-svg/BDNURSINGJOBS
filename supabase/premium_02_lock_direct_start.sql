-- ধাপ ১ (খ): নতুন কোড লাইভ হয়ে পরীক্ষা শুরু হচ্ছে নিশ্চিত হওয়ার পরে চালান।
begin;
do $$ declare f regprocedure; begin
  for f in select oid::regprocedure from pg_proc where pronamespace = 'public'::regnamespace
    and proname in ('start_mcq_exam','start_paid_mcq_exam','start_model_test','start_model_test_v2','start_bank_exam','start_shared_exam','retake_mcq_exam')
  loop execute format('revoke execute on function %s from public, anon, authenticated', f); end loop;
end $$;
-- ব্যাক করলে গোনা-হওয়া পরীক্ষা আর মুছবে না, তাই পরে চালিয়ে যাওয়া যাবে
create or replace function public.abandon_mcq_attempt(p_attempt uuid, p_token uuid)
returns boolean language plpgsql security definer set search_path = public, pg_temp as $$
declare n int;
begin
  delete from public.exam_attempts where id = p_attempt and token = p_token and status = 'in_progress'
    and not exists (select 1 from public.guest_exam_usage u where u.attempt_id = p_attempt);
  get diagnostics n = row_count;
  return n > 0;
end $$;
commit;
