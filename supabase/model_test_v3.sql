-- ১) বিষয়ভিত্তিক প্রশ্নসংখ্যা  ২) একই মোবাইলে আগের প্রশ্ন আর আসবে না  ৩) আগের পরীক্ষা আবার দেওয়া
-- Supabase ব্যাকআপ নিয়ে এই ফাইল চালান, তারপর কোড আপলোড করুন। কোনো ডাটা মোছে না।
begin;
create index if not exists exam_attempts_mobile_idx on public.exam_attempts (mobile);

-- এই মোবাইল নিজে বানানো পরীক্ষায় যেসব প্রশ্ন আগে পেয়েছে
create or replace function public._mcq_seen(p_mobile text)
returns text[] language sql stable security definer set search_path = public, pg_temp as $$
  select coalesce(array_agg(distinct public._mcq_qkey(q.question)), '{}')
  from public.exam_attempts a
  join public.exams e on e.id = a.exam_id and e.is_auto
  join public.exam_questions q on q.exam_id = a.exam_id
  where a.mobile = p_mobile
$$;
revoke all on function public._mcq_seen(text) from public, anon, authenticated;

create or replace function public.start_model_test(p_parts jsonb, p_name text, p_mobile text, p_email text default null)
returns jsonb language plpgsql security definer set search_path = public, pg_temp as $$
declare
  a public.exam_attempts; v_exam bigint; v_ids bigint[] := '{}'; v_part bigint[]; r record; v_seen text[];
  v_name text := btrim(coalesce(p_name,'')); v_mobile text := public._mcq_norm_mobile(p_mobile);
  v_email text := nullif(btrim(coalesce(p_email,'')),''); v_n int;
begin
  if char_length(v_name) < 2 or char_length(v_name) > 80 then raise exception 'invalid_name'; end if;
  if v_mobile is null then raise exception 'invalid_mobile'; end if;
  if v_email is not null and (char_length(v_email) > 120 or v_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$') then raise exception 'invalid_email'; end if;
  if jsonb_typeof(p_parts) is distinct from 'object' then raise exception 'no_questions'; end if;
  if exists (select 1 from jsonb_each_text(p_parts) where value !~ '^[0-9]{1,3}$')
     or (select coalesce(sum(value::int),0) from jsonb_each_text(p_parts)) not between 1 and 200 then raise exception 'no_questions'; end if;
  if (select count(*) from public.exam_attempts where mobile = v_mobile and started_at > now() - interval '10 minutes') >= 5 then raise exception 'too_many'; end if;
  if (select count(*) from public.exam_attempts where started_at > now() - interval '1 minute') >= 300 then raise exception 'busy'; end if;

  v_seen := public._mcq_seen(v_mobile);
  for r in select key as grp, value::int as n from jsonb_each_text(p_parts) loop
    select array_agg(id) into v_part from (
      select id from (
        select id, rr, row_number() over (partition by subject, topic order by rr) as rn from (
          select distinct on (public._mcq_qkey(question)) id, subject, topic, random() as rr
          from public.question_bank
          where subject in (select name from public.mcq_subjects where grp = r.grp)
            and not (public._mcq_qkey(question) = any(v_seen))
          order by public._mcq_qkey(question), random()
        ) u
      ) t order by rn, rr limit r.n
    ) z;
    v_ids := v_ids || coalesce(v_part, '{}');
  end loop;
  v_n := cardinality(v_ids);
  if v_n = 0 then raise exception 'all_seen'; end if;

  insert into public.exams (title, subject, exam_type, duration_minutes, max_attempts, is_published, is_auto, negative_marking)
  values ('মডেল টেস্ট', null, 'model', v_n, 1, false, true, public.mcq_bank_negative()) returning id into v_exam;
  insert into public.exam_questions (exam_id, position, question, option_a, option_b, option_c, option_d, correct, explanation, subject, topic, difficulty, marks)
  select v_exam, row_number() over (order by random()), question, option_a, option_b, option_c, option_d, correct, explanation, subject, topic, difficulty, 1
  from public.question_bank where id = any(v_ids);
  insert into public.exam_attempts (exam_id, candidate_name, mobile, email, deadline)
  values (v_exam, v_name, v_mobile, v_email, now() + make_interval(mins => v_n)) returning * into a;
  return public._mcq_exam_payload(a);
end $$;
grant execute on function public.start_model_test(jsonb, text, text, text) to anon, authenticated;

create or replace function public.retake_mcq_exam(p_attempt uuid, p_token uuid)
returns jsonb language plpgsql security definer set search_path = public, pg_temp as $$
declare o public.exam_attempts; a public.exam_attempts; v_min int;
begin
  select * into o from public.exam_attempts where id = p_attempt and token = p_token;
  if not found then raise exception 'not_found'; end if;
  select duration_minutes into v_min from public.exams where id = o.exam_id and is_auto;
  if v_min is null then raise exception 'not_found'; end if;
  if (select count(*) from public.exam_attempts where mobile = o.mobile and started_at > now() - interval '10 minutes') >= 5 then raise exception 'too_many'; end if;
  insert into public.exam_attempts (exam_id, candidate_name, mobile, email, deadline)
  values (o.exam_id, o.candidate_name, o.mobile, o.email, now() + make_interval(mins => v_min)) returning * into a;
  return public._mcq_exam_payload(a);
end $$;
grant execute on function public.retake_mcq_exam(uuid, uuid) to anon, authenticated;

create or replace function public.start_bank_exam(p_subject text, p_count int, p_name text, p_mobile text, p_email text default null, p_topic text default null, p_group text default null)
returns jsonb language plpgsql security definer set search_path = public, pg_temp as $$
declare
  a public.exam_attempts; v_exam bigint; v_ids bigint[];
  v_name text := btrim(coalesce(p_name,'')); v_mobile text := public._mcq_norm_mobile(p_mobile);
  v_email text := nullif(btrim(coalesce(p_email,'')),''); v_sub text := nullif(btrim(coalesce(p_subject,'')),''); v_n int; v_seen text[];
begin
  if char_length(v_name) < 2 or char_length(v_name) > 80 then raise exception 'invalid_name'; end if;
  if v_mobile is null then raise exception 'invalid_mobile'; end if;
  if v_email is not null and (char_length(v_email) > 120 or v_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$') then raise exception 'invalid_email'; end if;
  if p_count is null or p_count not in (10,20,30,50,100,200) then raise exception 'no_questions'; end if;
  if (select count(*) from public.exam_attempts where mobile = v_mobile and started_at > now() - interval '10 minutes') >= 5 then raise exception 'too_many'; end if;
  if (select count(*) from public.exam_attempts where started_at > now() - interval '1 minute') >= 300 then raise exception 'busy'; end if;

  v_seen := public._mcq_seen(v_mobile);
  -- একই লেখার প্রশ্ন একবারই; প্রতিটি বিষয় থেকে পালাক্রমে
  select array_agg(id order by rn, r) into v_ids from (
    select id, r, row_number() over (partition by subject, topic order by r) as rn from (
      select distinct on (public._mcq_qkey(question)) id, subject, topic, random() as r
      from public.question_bank where (v_sub is null or subject = v_sub) and (nullif(p_topic,'') is null or topic = p_topic)
        and (nullif(p_group,'') is null or subject in (select name from public.mcq_subjects where grp = any(string_to_array(p_group, ','))))
        and not (public._mcq_qkey(question) = any(v_seen))
      order by public._mcq_qkey(question), random()
    ) u
  ) t;
  v_ids := v_ids[1:p_count];
  v_n := coalesce(cardinality(v_ids), 0);
  if v_n = 0 then raise exception 'all_seen'; end if;

  insert into public.exams (title, subject, exam_type, duration_minutes, max_attempts, is_published, is_auto, negative_marking)
  values (case when v_sub is null then 'মডেল টেস্ট' else left(coalesce(nullif(p_topic,''), v_sub) || ' পরীক্ষা', 200) end, v_sub,
          case when v_sub is null then 'model' else 'subject' end, v_n, 1, false, true, public.mcq_bank_negative()) returning id into v_exam;
  insert into public.exam_questions (exam_id, position, question, option_a, option_b, option_c, option_d, correct, explanation, subject, topic, difficulty, marks)
  select v_exam, row_number() over (order by random()), question, option_a, option_b, option_c, option_d, correct, explanation, subject, topic, difficulty, 1
  from public.question_bank where id = any(v_ids);
  insert into public.exam_attempts (exam_id, candidate_name, mobile, email, deadline)
  values (v_exam, v_name, v_mobile, v_email, now() + make_interval(mins => v_n)) returning * into a;
  return public._mcq_exam_payload(a);
end $$;

create or replace function public.get_mcq_history(p_items jsonb)
returns jsonb language sql stable security definer set search_path = public, pg_temp as $$
  select coalesce(jsonb_agg(jsonb_build_object(
    'attempt_id', a.id, 'exam_title', e.title, 'exam_type', e.exam_type, 'status', a.status,
    'started_at', a.started_at, 'submitted_at', a.submitted_at,
    'obtained_marks', a.obtained_marks, 'total_marks', a.total_marks,
    'percentage', a.percentage, 'passed', a.passed,
    'is_auto', e.is_auto, 'questions', (select count(*) from public.exam_questions q where q.exam_id = e.id)) order by a.started_at desc), '[]'::jsonb)
  from jsonb_to_recordset(
         case when jsonb_typeof(p_items) = 'array' and jsonb_array_length(p_items) <= 50 then p_items else '[]'::jsonb end
       ) as t(id uuid, token uuid)
  join public.exam_attempts a on a.id = t.id and a.token = t.token
  join public.exams e on e.id = a.exam_id
$$;
commit;
