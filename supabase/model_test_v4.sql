-- মডেল টেস্ট v4: নির্দিষ্ট প্রশ্নসংখ্যা, টপিক ও সাবটপিক জুড়ে সুষম র‍্যান্ডম বাছাই।
-- শুধু দুটি নতুন ফাংশন যোগ করে; কোনো ডাটা বা পুরনো ফাংশন বদলায় না। model_test_v3.sql চালানো থাকতে হবে।
begin;
create or replace function public.model_test_availability() returns jsonb
language sql stable security definer set search_path = public, pg_temp as $$
  select coalesce(jsonb_object_agg(grp, n), '{}'::jsonb) from (
    select s.grp, count(distinct public._mcq_qkey(b.question)) as n
    from public.question_bank b join public.mcq_subjects s on s.name = b.subject
    where btrim(b.option_a) <> '' and btrim(b.option_b) <> '' and btrim(b.option_c) <> '' and btrim(b.option_d) <> ''
    group by s.grp) x
$$;

create or replace function public.start_model_test_v2(p_parts jsonb, p_name text, p_mobile text, p_email text default null)
returns jsonb language plpgsql security definer set search_path = public, pg_temp as $$
declare
  a public.exam_attempts; v_exam bigint; v_ids bigint[] := '{}'; v_keys text[] := '{}'; v_part bigint[]; r record; v_seen text[];
  v_name text := btrim(coalesce(p_name,'')); v_mobile text := public._mcq_norm_mobile(p_mobile);
  v_email text := nullif(btrim(coalesce(p_email,'')),''); v_n int;
begin
  if char_length(v_name) < 2 or char_length(v_name) > 80 then raise exception 'invalid_name'; end if;
  if v_mobile is null then raise exception 'invalid_mobile'; end if;
  if v_email is not null and (char_length(v_email) > 120 or v_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$') then raise exception 'invalid_email'; end if;
  if jsonb_typeof(p_parts) is distinct from 'object' then raise exception 'no_questions'; end if;
  if exists (select 1 from jsonb_each_text(p_parts) where value !~ '^[0-9]{1,3}$' or key not in ('বাংলা','ইংরেজি','সাধারণ জ্ঞান','নার্সিং টেকনিক্যাল'))
    then raise exception 'no_questions'; end if;
  select coalesce(sum(value::int),0) into v_n from jsonb_each_text(p_parts);
  if v_n not between 1 and 200 then raise exception 'no_questions'; end if;
  if (select count(*) from public.exam_attempts where mobile = v_mobile and started_at > now() - interval '10 minutes') >= 5 then raise exception 'too_many'; end if;
  if (select count(*) from public.exam_attempts where started_at > now() - interval '1 minute') >= 300 then raise exception 'busy'; end if;

  v_seen := public._mcq_seen(v_mobile);
  for r in select key as grp, value::int as n from jsonb_each_text(p_parts) where value::int > 0 loop
    -- টপিকগুলো থেকে পালাক্রমে; টপিকের ভেতরে সাবটপিকগুলো পালাক্রমে; আগে না দেখা প্রশ্ন অগ্রাধিকার
    select array_agg(id) into v_part from (
      select id from (
        select id, rr, seen, row_number() over (partition by subject, topic order by sr, seen, rr) as rn from (
          select id, subject, topic, rr, seen,
                 row_number() over (partition by subject, topic, subtopic order by seen, rr) as sr
          from (
            select distinct on (public._mcq_qkey(b.question)) b.id, b.subject, b.topic, b.subtopic, random() as rr,
                   public._mcq_qkey(b.question) = any(v_seen) as seen
            from public.question_bank b join public.mcq_subjects s on s.name = b.subject and s.grp = r.grp
            where btrim(b.option_a) <> '' and btrim(b.option_b) <> '' and btrim(b.option_c) <> '' and btrim(b.option_d) <> ''
              and not (public._mcq_qkey(b.question) = any(v_keys))
            order by public._mcq_qkey(b.question), random()
          ) u
        ) w
      ) t order by rn, seen, rr limit r.n
    ) z;
    if coalesce(cardinality(v_part),0) < r.n then raise exception 'not_enough'; end if;
    v_ids := v_ids || v_part;
    v_keys := v_keys || array(select public._mcq_qkey(question) from public.question_bank where id = any(v_part));
  end loop;

  insert into public.exams (title, subject, exam_type, duration_minutes, max_attempts, is_published, is_auto, negative_marking)
  values ('মডেল টেস্ট', null, 'model', v_n, 1, false, true, public.mcq_bank_negative()) returning id into v_exam;
  insert into public.exam_questions (exam_id, position, question, option_a, option_b, option_c, option_d, correct, explanation, subject, topic, difficulty, marks)
  select v_exam, row_number() over (order by random()), question, option_a, option_b, option_c, option_d, correct, explanation, subject, topic, difficulty, 1
  from public.question_bank where id = any(v_ids);
  insert into public.exam_attempts (exam_id, candidate_name, mobile, email, deadline)
  values (v_exam, v_name, v_mobile, v_email, now() + make_interval(mins => v_n)) returning * into a;
  return public._mcq_exam_payload(a);
end $$;
revoke all on function public.model_test_availability(), public.start_model_test_v2(jsonb,text,text,text) from public;
grant execute on function public.model_test_availability(), public.start_model_test_v2(jsonb,text,text,text) to anon, authenticated;
commit;
