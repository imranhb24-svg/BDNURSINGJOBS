-- মডেল টেস্ট v5: বিষয়ভিত্তিক "সম্পূর্ণ / টপিক" বাছাই ও সমান নম্বর বণ্টন।
-- model_test_v4.sql ও premium_*.sql-এর পরে চালান। কোনো ডাটা বা পুরনো ফাংশন মোছে না। আবার চালানো নিরাপদ।
begin;
create or replace function public.model_test_topics() returns jsonb
language sql stable security definer set search_path = public, pg_temp as $$
  with q as (
    select s.grp, nullif(btrim(b.topic),'') as t, public._mcq_qkey(b.question) as k
    from public.question_bank b join public.mcq_subjects s on s.name = b.subject
    where btrim(b.option_a) <> '' and btrim(b.option_b) <> '' and btrim(b.option_c) <> '' and btrim(b.option_d) <> ''
  ), names as (
    select s.grp, btrim(m.name) as t from public.mcq_topics m join public.mcq_subjects s on s.name = m.subject
    union select grp, t from q where t is not null
  )
  select coalesce(jsonb_object_agg(g.grp, jsonb_build_object(
    'total', (select count(distinct k) from q where q.grp = g.grp),
    'topics', coalesce((select jsonb_agg(jsonb_build_object('t', n.t, 'n',
        (select count(distinct k) from q where q.grp = n.grp and q.t = n.t)) order by n.t)
      from names n where n.grp = g.grp), '[]'::jsonb))), '{}'::jsonb)
  from (select distinct grp from public.mcq_subjects) g
$$;

-- p_config: [{"g":"বাংলা","topics":null,"n":20}, {"g":"ইংরেজি","topics":["Tense"],"n":30}]  (n না দিলে সমান ভাগ)
create or replace function public.start_model_test_v3(p_config jsonb, p_total int, p_name text, p_mobile text, p_email text default null)
returns jsonb language plpgsql security definer set search_path = public, pg_temp as $$
declare
  a public.exam_attempts; v_exam bigint; v_ids bigint[] := '{}'; v_keys text[] := '{}'; v_part bigint[]; r record; v_seen text[];
  v_name text := btrim(coalesce(p_name,'')); v_mobile text := public._mcq_norm_mobile(p_mobile);
  v_email text := nullif(btrim(coalesce(p_email,'')),''); v_k int; v_n int;
  v_order constant text[] := array['বাংলা','ইংরেজি','সাধারণ জ্ঞান','নার্সিং টেকনিক্যাল'];
begin
  if char_length(v_name) < 2 or char_length(v_name) > 80 then raise exception 'invalid_name'; end if;
  if v_mobile is null then raise exception 'invalid_mobile'; end if;
  if v_email is not null and (char_length(v_email) > 120 or v_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$') then raise exception 'invalid_email'; end if;
  if jsonb_typeof(p_config) is distinct from 'array' then raise exception 'no_questions'; end if;
  v_k := jsonb_array_length(p_config);
  if v_k not between 1 and 4 or p_total is null or p_total < v_k or p_total > 100 then raise exception 'no_questions'; end if;
  if (select count(distinct e->>'g') from jsonb_array_elements(p_config) e where e->>'g' = any(v_order)) <> v_k then raise exception 'no_questions'; end if;
  if exists (select 1 from jsonb_array_elements(p_config) e where jsonb_typeof(e->'topics') not in ('null','array') or e->'topics' = '[]'::jsonb)
    then raise exception 'no_questions'; end if;
  -- বিষয়ভিত্তিক নম্বর দিলে সবগুলোতেই দিতে হবে এবং যোগফল মোট নম্বরের সমান হবে
  if exists (select 1 from jsonb_array_elements(p_config) e where e ? 'n') then
    if exists (select 1 from jsonb_array_elements(p_config) e where coalesce(e->>'n','') !~ '^[1-9][0-9]{0,2}$') then raise exception 'no_questions'; end if;
    if (select sum((e->>'n')::int) from jsonb_array_elements(p_config) e) <> p_total then raise exception 'no_questions'; end if;
  end if;
  if (select count(*) from public.exam_attempts where mobile = v_mobile and started_at > now() - interval '10 minutes') >= 5 then raise exception 'too_many'; end if;
  if (select count(*) from public.exam_attempts where started_at > now() - interval '1 minute') >= 300 then raise exception 'busy'; end if;

  v_seen := public._mcq_seen(v_mobile);
  for r in
    select e->>'g' as grp, (e->>'n')::int as want,
           case when jsonb_typeof(e->'topics') = 'array' then array(select btrim(x) from jsonb_array_elements_text(e->'topics') x) end as topics,
           row_number() over (order by array_position(v_order, e->>'g')) as i
    from jsonb_array_elements(p_config) e order by i
  loop
    -- সমান ভাগ; বাকি নম্বর প্রথম বিষয়গুলো একটি করে পায়
    v_n := coalesce(r.want, p_total / v_k + case when r.i <= p_total % v_k then 1 else 0 end);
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
              and (r.topics is null or btrim(b.topic) = any(r.topics))
              and not (public._mcq_qkey(b.question) = any(v_keys))
            order by public._mcq_qkey(b.question), random()
          ) u
        ) w
      ) t order by rn, seen, rr limit v_n
    ) z;
    if coalesce(cardinality(v_part),0) < v_n then raise exception 'not_enough'; end if;
    v_ids := v_ids || v_part;
    v_keys := v_keys || array(select public._mcq_qkey(question) from public.question_bank where id = any(v_part));
  end loop;

  insert into public.exams (title, subject, exam_type, duration_minutes, max_attempts, is_published, is_auto, negative_marking)
  values ('মডেল টেস্ট', null, 'model', p_total, 1, false, true, public.mcq_bank_negative()) returning id into v_exam;
  insert into public.exam_questions (exam_id, position, question, option_a, option_b, option_c, option_d, correct, explanation, subject, topic, difficulty, marks)
  select v_exam, row_number() over (order by random()), question, option_a, option_b, option_c, option_d, correct, explanation, subject, topic, difficulty, 1
  from public.question_bank where id = any(v_ids);
  insert into public.exam_attempts (exam_id, candidate_name, mobile, email, deadline)
  values (v_exam, v_name, v_mobile, v_email, now() + make_interval(mins => p_total)) returning * into a;
  return public._mcq_exam_payload(a);
end $$;
revoke all on function public.model_test_topics(), public.start_model_test_v3(jsonb,int,text,text,text) from public, anon, authenticated;
grant execute on function public.model_test_topics() to anon, authenticated;
-- পরীক্ষা শুরু শুধু সার্ভারের দৈনিক সীমা যাচাইয়ের ভেতর দিয়ে
do $do$
declare d text := pg_get_functiondef('public.guest_start_exam(uuid,text,text,jsonb)'::regprocedure);
begin
  if position('start_model_test_v3' in d) > 0 then return; end if;
  d := replace(d, 'case p_fn', $x$case p_fn
    when 'start_model_test_v3' then r := public.start_model_test_v3(a->'p_config', (a->>'p_total')::int, a->>'p_name', a->>'p_mobile', a->>'p_email');$x$);
  execute d;
end $do$;
commit;
