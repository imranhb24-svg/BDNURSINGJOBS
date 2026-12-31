-- আগের পরীক্ষার বিষয়ের নাম দেখানো ও চিরতরে মুছে ফেলা
begin;
create or replace function public.get_mcq_history(p_items jsonb)
returns jsonb language sql stable security definer set search_path = public, pg_temp as $$
  select coalesce(jsonb_agg(jsonb_build_object(
    'attempt_id', a.id, 'exam_title', e.title, 'exam_type', e.exam_type, 'status', a.status,
    'started_at', a.started_at, 'submitted_at', a.submitted_at,
    'obtained_marks', a.obtained_marks, 'total_marks', a.total_marks,
    'percentage', a.percentage, 'passed', a.passed,
    'is_auto', e.is_auto,
    'subjects', (select jsonb_agg(distinct q.subject) filter (where q.subject is not null) from public.exam_questions q where q.exam_id = e.id), 'questions', (select count(*) from public.exam_questions q where q.exam_id = e.id)) order by a.started_at desc), '[]'::jsonb)
  from jsonb_to_recordset(
         case when jsonb_typeof(p_items) = 'array' and jsonb_array_length(p_items) <= 50 then p_items else '[]'::jsonb end
       ) as t(id uuid, token uuid)
  join public.exam_attempts a on a.id = t.id and a.token = t.token
  join public.exams e on e.id = a.exam_id
$$;

create or replace function public.delete_mcq_attempt(p_attempt uuid, p_token uuid)
returns void language plpgsql security definer set search_path = public, pg_temp as $$
declare v_exam bigint;
begin
  select a.exam_id into v_exam from public.exam_attempts a join public.exams e on e.id = a.exam_id and e.is_auto
   where a.id = p_attempt and a.token = p_token;
  if v_exam is null then return; end if;
  delete from public.exam_attempts where id = p_attempt and token = p_token;
  -- অন্য কেউ একই পরীক্ষা না দিয়ে থাকলে প্রশ্নপত্রও মুছে যাবে
  delete from public.exams e where e.id = v_exam and e.is_auto
     and not exists (select 1 from public.exam_attempts a where a.exam_id = e.id);
end $$;
revoke all on function public.delete_mcq_attempt(uuid, uuid) from public;
grant execute on function public.delete_mcq_attempt(uuid, uuid) to anon, authenticated;
commit;
