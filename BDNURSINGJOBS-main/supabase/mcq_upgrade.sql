-- ============================================================
-- BDNURSINGJOBS MCQ আপগ্রেড (mcq_exams.sql চালানোর পরে এটি চালান)
-- Supabase SQL Editor-এ একবার চালান। আবার চালালেও ক্ষতি নেই।
--
-- যা যোগ হয়:
--   * পরীক্ষার ধরন (বিষয়ভিত্তিক / টপিকভিত্তিক / ফুল মডেল টেস্ট) ও টপিক
--   * প্রশ্নে টপিক; প্রশ্নব্যাংক (question_bank) ও ব্যাংক থেকে প্রশ্ন যোগ
--   * "পরে দেখব" চিহ্ন সার্ভারে সংরক্ষণ (রিফ্রেশ করলেও থাকে)
--   * ফলাফলে বিষয়ভিত্তিক বিশ্লেষণ, সময়, মেধা-অবস্থান
--   * পরীক্ষার্থীর ইতিহাস (স্কোরসহ) ও অ্যাডমিনের প্রশ্নভিত্তিক পরিসংখ্যান
--   * অ্যাডমিন-অনলি সুরক্ষা (is_mcq_admin) ও ফলাফল বদলানো বন্ধ
--
-- আগের exams, exam_questions, exam_attempts-এর কোনো তথ্য মুছে যায় না।
-- জবস, নিউজ, আর্টিকেল ইত্যাদি টেবিলে হাত দেওয়া হয় না।
-- ============================================================

-- ---------- ১. অ্যাডমিন যাচাই ----------
-- mcq_admins ফাঁকা থাকলে আগের মতোই যেকোনো লগইন করা অ্যাডমিন কাজ করতে পারবেন (কিছু ভাঙবে না)।
-- নিজের ইউজার ID বসালে শুধু সেই ID-গুলোই MCQ ম্যানেজ করতে পারবে। নিচে শেষে নির্দেশনা দেখুন।
create table if not exists public.mcq_admins (
  user_id uuid primary key,
  note text,
  created_at timestamptz not null default now()
);
alter table public.mcq_admins enable row level security;
revoke all on public.mcq_admins from anon, authenticated;

create or replace function public.is_mcq_admin()
returns boolean language sql stable security definer set search_path = public, pg_temp as $$
  select auth.uid() is not null
     and (not exists (select 1 from public.mcq_admins)
          or exists (select 1 from public.mcq_admins where user_id = auth.uid()))
$$;
revoke all on function public.is_mcq_admin() from public, anon;
grant execute on function public.is_mcq_admin() to authenticated;

-- ---------- ২. নতুন কলাম (আগের রেকর্ড অক্ষত) ----------
alter table public.exams add column if not exists exam_type text not null default 'model';
alter table public.exams add column if not exists topic text;
do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'exams_exam_type_check') then
    alter table public.exams add constraint exams_exam_type_check check (exam_type in ('subject','topic','model'));
  end if;
end $$;

alter table public.exam_questions add column if not exists topic text;
alter table public.exam_attempts add column if not exists marked jsonb not null default '[]'::jsonb;

-- ---------- ৩. প্রশ্নব্যাংক ----------
create table if not exists public.question_bank (
  id bigint generated always as identity primary key,
  question text not null check (char_length(question) >= 3),
  option_a text not null,
  option_b text not null,
  option_c text not null,
  option_d text not null,
  correct char(1) not null check (correct in ('A','B','C','D')),
  explanation text,
  subject text,
  topic text,
  difficulty text not null default 'medium' check (difficulty in ('easy','medium','hard')),
  marks numeric(6,2) not null default 1 check (marks > 0),
  created_at timestamptz not null default now()
);
create index if not exists question_bank_subject_idx on public.question_bank (subject, topic);

alter table public.question_bank enable row level security;
revoke all on public.question_bank from anon;
grant all on public.question_bank to authenticated;
drop policy if exists "admin all question_bank" on public.question_bank;
create policy "admin all question_bank" on public.question_bank for all to authenticated
  using (public.is_mcq_admin()) with check (public.is_mcq_admin());

-- ---------- ৪. টেবিলের অনুমতি কড়া করা ----------
drop policy if exists "admin all exams" on public.exams;
drop policy if exists "admin all exam_questions" on public.exam_questions;
drop policy if exists "admin all exam_attempts" on public.exam_attempts;
drop policy if exists "admin read exam_attempts" on public.exam_attempts;
drop policy if exists "admin delete exam_attempts" on public.exam_attempts;

create policy "admin all exams" on public.exams for all to authenticated
  using (public.is_mcq_admin()) with check (public.is_mcq_admin());
create policy "admin all exam_questions" on public.exam_questions for all to authenticated
  using (public.is_mcq_admin()) with check (public.is_mcq_admin());
-- ফলাফল শুধু দেখা ও (প্রয়োজনে) মুছা যাবে; কেউ নম্বর বদলাতে বা বানাতে পারবে না।
create policy "admin read exam_attempts" on public.exam_attempts for select to authenticated
  using (public.is_mcq_admin());
create policy "admin delete exam_attempts" on public.exam_attempts for delete to authenticated
  using (public.is_mcq_admin());
revoke insert, update on public.exam_attempts from authenticated;

-- ---------- ৫. সহায়ক ফাংশন ----------
create or replace function public._mcq_clean_marked(p_exam bigint, p jsonb)
returns jsonb language sql stable set search_path = public, pg_temp as $$
  select coalesce(jsonb_agg(distinct t.qid), '[]'::jsonb)
  from (
    select case when v ~ '^[0-9]{1,18}$' then v::bigint end as qid
    from (
      select value #>> '{}' as v
      from jsonb_array_elements(case when jsonb_typeof(p) = 'array' then p else '[]'::jsonb end)
      limit 1000
    ) x
  ) t
  where t.qid is not null
    and exists (select 1 from public.exam_questions q where q.exam_id = p_exam and q.id = t.qid)
$$;

-- প্রশ্নপত্র (সঠিক উত্তর ছাড়া)
create or replace function public._mcq_exam_payload(a public.exam_attempts)
returns jsonb language sql stable security definer set search_path = public, pg_temp as $$
  select jsonb_build_object(
    'status', 'in_progress',
    'attempt_id', a.id,
    'token', a.token,
    'candidate_name', a.candidate_name,
    'deadline', a.deadline,
    'server_now', now(),
    'answers', a.answers,
    'marked', a.marked,
    'exam', jsonb_build_object('id', e.id, 'title', e.title, 'subject', e.subject, 'topic', e.topic,
            'exam_type', e.exam_type, 'duration_minutes', e.duration_minutes,
            'negative_marking', e.negative_marking),
    'questions', coalesce((
      select jsonb_agg(jsonb_build_object('id', q.id, 'question', q.question,
             'a', q.option_a, 'b', q.option_b, 'c', q.option_c, 'd', q.option_d, 'marks', q.marks,
             'subject', q.subject, 'topic', q.topic)
             order by q.position, q.id)
      from public.exam_questions q where q.exam_id = a.exam_id), '[]'::jsonb)
  )
  from public.exams e where e.id = a.exam_id
$$;

-- ফলাফল (উত্তরসহ পর্যালোচনা শুধু অ্যাডমিনের নির্ধারিত নিয়মে)
create or replace function public._mcq_result_json(a public.exam_attempts)
returns jsonb language plpgsql stable security definer set search_path = public, pg_temp as $$
declare
  e public.exams;
  v_review boolean;
  v_rank int;
  v_people int;
  v_break jsonb;
begin
  select * into e from public.exams where id = a.exam_id;
  v_review := e.show_answers = 'after_submit'
              or (e.show_answers = 'after_close' and e.ends_at is not null and now() > e.ends_at);

  select 1 + count(*) filter (where x.obtained_marks > a.obtained_marks
                               or (x.obtained_marks = a.obtained_marks and x.submitted_at < a.submitted_at)),
         count(*)
    into v_rank, v_people
  from public.exam_attempts x
  where x.exam_id = a.exam_id and x.status = 'submitted';

  -- বিষয়/টপিকভিত্তিক বিশ্লেষণ (শুধু সংখ্যা, সঠিক উত্তর নয়)
  select coalesce(jsonb_agg(jsonb_build_object(
           'subject', g.subj, 'total', g.total, 'correct', g.ok, 'wrong', g.bad, 'unanswered', g.noans,
           'marks', g.marks, 'obtained', g.obt) order by g.subj), '[]'::jsonb)
    into v_break
  from (
    select coalesce(nullif(btrim(q.subject), ''), nullif(btrim(e.subject), ''), 'অন্যান্য') as subj,
           count(*) as total,
           count(*) filter (where a.answers ->> q.id::text = q.correct::text) as ok,
           count(*) filter (where a.answers ->> q.id::text is not null and a.answers ->> q.id::text <> q.correct::text) as bad,
           count(*) filter (where a.answers ->> q.id::text is null) as noans,
           sum(q.marks) as marks,
           greatest(0,
             coalesce(sum(q.marks) filter (where a.answers ->> q.id::text = q.correct::text), 0)
             - coalesce(sum(q.marks) filter (where a.answers ->> q.id::text is not null and a.answers ->> q.id::text <> q.correct::text), 0) * e.negative_marking
           ) as obt
    from public.exam_questions q
    where q.exam_id = a.exam_id
    group by 1
  ) g;

  return jsonb_build_object(
    'status', 'submitted',
    'attempt_id', a.id,
    'candidate_name', a.candidate_name,
    'exam_title', e.title,
    'exam_type', e.exam_type,
    'negative_marking', e.negative_marking,
    'total_questions', a.total_questions,
    'correct', a.correct_count,
    'wrong', a.wrong_count,
    'unanswered', a.unanswered_count,
    'total_marks', a.total_marks,
    'obtained_marks', a.obtained_marks,
    'percentage', a.percentage,
    'passed', a.passed,
    'pass_marks', e.pass_marks,
    'started_at', a.started_at,
    'submitted_at', a.submitted_at,
    'time_taken_seconds', case when a.submitted_at is null then null
                               else greatest(0, round(extract(epoch from (least(a.submitted_at, a.deadline) - a.started_at))))::int end,
    'rank', v_rank,
    'participants', v_people,
    'negative_deducted', (select round(coalesce(sum(q.marks), 0) * e.negative_marking, 2)
                            from public.exam_questions q
                           where q.exam_id = a.exam_id and a.answers ->> q.id::text is not null
                             and a.answers ->> q.id::text <> q.correct::text),
    'breakdown', v_break,
    'review_available', v_review,
    'review', case when v_review then coalesce((
        select jsonb_agg(jsonb_build_object('id', q.id, 'question', q.question,
               'a', q.option_a, 'b', q.option_b, 'c', q.option_c, 'd', q.option_d,
               'correct', q.correct, 'selected', a.answers ->> q.id::text,
               'explanation', q.explanation, 'subject', q.subject, 'topic', q.topic, 'marks', q.marks)
               order by q.position, q.id)
        from public.exam_questions q where q.exam_id = a.exam_id), '[]'::jsonb)
      else null end
  );
end $$;

-- ---------- ৬. দর্শকের ফাংশন ----------
create or replace function public.list_published_exams()
returns jsonb language sql stable security definer set search_path = public, pg_temp as $$
  select coalesce(jsonb_agg(jsonb_build_object(
    'id', e.id, 'title', e.title, 'subject', e.subject, 'topic', e.topic, 'exam_type', e.exam_type,
    'description', e.description,
    'duration_minutes', e.duration_minutes, 'negative_marking', e.negative_marking,
    'pass_marks', e.pass_marks, 'starts_at', e.starts_at, 'ends_at', e.ends_at,
    'access', e.access, 'price', e.price,
    'question_count', q.cnt, 'total_marks', q.tm) order by e.created_at desc), '[]'::jsonb)
  from public.exams e
  cross join lateral (select count(*) as cnt, coalesce(sum(marks), 0) as tm from public.exam_questions where exam_id = e.id) q
  where e.is_published and q.cnt > 0 and (e.ends_at is null or e.ends_at > now())
$$;

-- উত্তর ও "পরে দেখব" চিহ্ন সংরক্ষণ। পুরনো তিন-প্যারামিটারের ফাংশন সরিয়ে নতুনটি বসে।
drop function if exists public.save_mcq_answers(uuid, uuid, jsonb);
create or replace function public.save_mcq_answers(p_attempt uuid, p_token uuid, p_answers jsonb, p_marked jsonb default null)
returns jsonb language plpgsql security definer set search_path = public, pg_temp as $$
declare a public.exam_attempts;
begin
  select * into a from public.exam_attempts where id = p_attempt and token = p_token for update;
  if not found then raise exception 'not_found'; end if;
  if a.status <> 'in_progress' then return jsonb_build_object('ok', false, 'status', 'submitted'); end if;
  if now() > a.deadline then return jsonb_build_object('ok', false, 'status', 'expired'); end if;
  update public.exam_attempts
     set answers = public._mcq_clean_answers(a.exam_id, p_answers),   -- পূর্ণ তালিকা বসে, তাই "উত্তর মুছুন"-ও কাজ করে
         marked = case when p_marked is null then a.marked else public._mcq_clean_marked(a.exam_id, p_marked) end
   where id = a.id;
  return jsonb_build_object('ok', true, 'server_now', now());
end $$;


-- জমা: সময়ের মধ্যে এলে ক্লায়েন্টের চূড়ান্ত উত্তর-তালিকা, নইলে সার্ভারে সময়মতো সংরক্ষিত উত্তর গণনা হয়।
create or replace function public.submit_mcq_exam(p_attempt uuid, p_token uuid, p_answers jsonb default '{}'::jsonb)
returns jsonb language plpgsql security definer set search_path = public, pg_temp as $$
declare
  a public.exam_attempts;
  v_ans jsonb;
  v_clean jsonb;
begin
  select * into a from public.exam_attempts where id = p_attempt and token = p_token for update;
  if not found then raise exception 'not_found'; end if;
  if a.status = 'submitted' then return public._mcq_result_json(a); end if;  -- দ্বিতীয়বার জমা হয় না
  v_clean := public._mcq_clean_answers(a.exam_id, p_answers);
  if now() <= a.deadline + interval '20 seconds' and v_clean <> '{}'::jsonb then
    v_ans := v_clean;
  else
    v_ans := a.answers;
  end if;
  perform public._mcq_grade(a.id, v_ans);
  select * into a from public.exam_attempts where id = a.id;
  return public._mcq_result_json(a);
end $$;

-- পরীক্ষার্থীর নিজের ইতিহাস (নিজের ফোনে রাখা id+token দিয়ে; অন্যেরটা দেখা যায় না)
create or replace function public.get_mcq_history(p_items jsonb)
returns jsonb language sql stable security definer set search_path = public, pg_temp as $$
  select coalesce(jsonb_agg(jsonb_build_object(
    'attempt_id', a.id, 'exam_title', e.title, 'exam_type', e.exam_type, 'status', a.status,
    'started_at', a.started_at, 'submitted_at', a.submitted_at,
    'obtained_marks', a.obtained_marks, 'total_marks', a.total_marks,
    'percentage', a.percentage, 'passed', a.passed) order by a.started_at desc), '[]'::jsonb)
  from jsonb_to_recordset(
         case when jsonb_typeof(p_items) = 'array' and jsonb_array_length(p_items) <= 50 then p_items else '[]'::jsonb end
       ) as t(id uuid, token uuid)
  join public.exam_attempts a on a.id = t.id and a.token = t.token
  join public.exams e on e.id = a.exam_id
$$;

-- ---------- ৭. অ্যাডমিনের ফাংশন ----------
-- প্রশ্নব্যাংক থেকে পরীক্ষায় প্রশ্ন যোগ (নির্বাচিত id বা বিষয়/টপিক অনুযায়ী র‍্যান্ডম)।
create or replace function public.admin_add_bank_questions(
  p_exam bigint, p_ids bigint[] default null, p_subject text default null, p_topic text default null, p_count int default 10)
returns int language plpgsql security definer set search_path = public, pg_temp as $$
declare v_pos int; v_n int;
begin
  if not public.is_mcq_admin() then raise exception 'forbidden'; end if;
  if not exists (select 1 from public.exams where id = p_exam) then raise exception 'exam_not_found'; end if;
  select coalesce(max(position), 0) into v_pos from public.exam_questions where exam_id = p_exam;
  with pick as (
    select b.* from public.question_bank b
    where (p_ids is not null and b.id = any(p_ids))
       or (p_ids is null
           and (nullif(btrim(p_subject), '') is null or b.subject = p_subject)
           and (nullif(btrim(p_topic), '') is null or b.topic = p_topic))
    order by case when p_ids is null then random() end, b.id
    limit case when p_ids is not null then 1000 else greatest(1, least(coalesce(p_count, 10), 500)) end
  ), ins as (
    insert into public.exam_questions (exam_id, position, question, option_a, option_b, option_c, option_d,
                                        correct, explanation, subject, topic, difficulty, marks)
    select p_exam, v_pos + row_number() over (order by id), question, option_a, option_b, option_c, option_d,
           correct, explanation, subject, topic, difficulty, marks
    from pick returning 1
  )
  select count(*) into v_n from ins;
  return v_n;
end $$;

-- প্রশ্নভিত্তিক পরিসংখ্যান (কতজন উত্তর দিল, কতজন সঠিক)
create or replace function public.admin_exam_stats(p_exam bigint)
returns jsonb language plpgsql stable security definer set search_path = public, pg_temp as $$
begin
  if not public.is_mcq_admin() then raise exception 'forbidden'; end if;
  return jsonb_build_object(
    'submitted', (select count(*) from public.exam_attempts where exam_id = p_exam and status = 'submitted'),
    'average_percentage', (select round(avg(percentage), 2) from public.exam_attempts where exam_id = p_exam and status = 'submitted'),
    'questions', coalesce((
      select jsonb_agg(jsonb_build_object('id', q.id, 'question', q.question, 'subject', q.subject,
             'attempted', s.att, 'correct', s.ok) order by q.position, q.id)
      from public.exam_questions q
      cross join lateral (
        select count(*) filter (where x.answers ->> q.id::text is not null) as att,
               count(*) filter (where x.answers ->> q.id::text = q.correct::text) as ok
        from public.exam_attempts x where x.exam_id = q.exam_id and x.status = 'submitted') s
      where q.exam_id = p_exam), '[]'::jsonb)
  );
end $$;

-- ---------- ৮. ফাংশনের অনুমতি ----------
revoke all on function public._mcq_clean_marked(bigint, jsonb) from public, anon, authenticated;
revoke all on function public._mcq_exam_payload(public.exam_attempts) from public, anon, authenticated;
revoke all on function public._mcq_result_json(public.exam_attempts) from public, anon, authenticated;

revoke all on function public.save_mcq_answers(uuid, uuid, jsonb, jsonb) from public;
revoke all on function public.get_mcq_history(jsonb) from public;
revoke all on function public.admin_add_bank_questions(bigint, bigint[], text, text, int) from public, anon;
revoke all on function public.admin_exam_stats(bigint) from public, anon;

grant execute on function public.list_published_exams() to anon, authenticated;
grant execute on function public.save_mcq_answers(uuid, uuid, jsonb, jsonb) to anon, authenticated;
grant execute on function public.get_mcq_history(jsonb) to anon, authenticated;
grant execute on function public.submit_mcq_exam(uuid, uuid, jsonb) to anon, authenticated;
grant execute on function public.admin_add_bank_questions(bigint, bigint[], text, text, int) to authenticated;
grant execute on function public.admin_exam_stats(bigint) to authenticated;

-- ============================================================
-- (ঐচ্ছিক, প্রস্তাবিত) শুধু আপনার অ্যাডমিন অ্যাকাউন্টকে MCQ ম্যানেজের অনুমতি দিতে:
-- Supabase > Authentication > Users থেকে আপনার User UID কপি করে নিচের লাইনে বসিয়ে চালান।
--   insert into public.mcq_admins (user_id, note) values ('আপনার-UID-এখানে', 'main admin');
-- ============================================================
