-- ============================================================
-- BDNURSINGJOBS MCQ পরীক্ষা সিস্টেম
-- Supabase SQL Editor-এ একবারই চালান। আবার চালালেও ক্ষতি নেই।
-- এটি নতুন তিনটি টেবিল (exams, exam_questions, exam_attempts) ও কয়েকটি ফাংশন বানায়।
-- আগের জবস, রেজাল্ট, নিউজ ও আর্টিকেলের টেবিলে হাত দেয় না।
-- ============================================================

-- ---------- টেবিল ----------
create table if not exists public.exams (
  id bigint generated always as identity primary key,
  title text not null check (char_length(title) between 3 and 200),
  subject text,
  description text,
  duration_minutes int not null check (duration_minutes between 1 and 600),
  negative_marking numeric(4,2) not null default 0 check (negative_marking >= 0 and negative_marking <= 1),
  pass_marks numeric(8,2) check (pass_marks is null or pass_marks >= 0),
  starts_at timestamptz,
  ends_at timestamptz,
  show_answers text not null default 'after_submit' check (show_answers in ('never','after_submit','after_close')),
  max_attempts int default 1 check (max_attempts is null or max_attempts >= 1),
  access text not null default 'free' check (access in ('free','paid')),
  price numeric(10,2) not null default 0 check (price >= 0),
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  check (ends_at is null or starts_at is null or ends_at > starts_at)
);

create table if not exists public.exam_questions (
  id bigint generated always as identity primary key,
  exam_id bigint not null references public.exams(id) on delete cascade,
  position int not null default 0,
  question text not null check (char_length(question) >= 3),
  option_a text not null,
  option_b text not null,
  option_c text not null,
  option_d text not null,
  correct char(1) not null check (correct in ('A','B','C','D')),
  explanation text,
  subject text,
  difficulty text not null default 'medium' check (difficulty in ('easy','medium','hard')),
  marks numeric(6,2) not null default 1 check (marks > 0),
  created_at timestamptz not null default now()
);
create index if not exists exam_questions_exam_idx on public.exam_questions (exam_id, position, id);

create table if not exists public.exam_attempts (
  id uuid primary key default gen_random_uuid(),
  token uuid not null default gen_random_uuid(),
  exam_id bigint not null references public.exams(id) on delete cascade,
  candidate_name text not null,
  mobile text not null,
  email text,
  started_at timestamptz not null default now(),
  deadline timestamptz not null,
  submitted_at timestamptz,
  status text not null default 'in_progress' check (status in ('in_progress','submitted')),
  answers jsonb not null default '{}'::jsonb,
  total_questions int,
  correct_count int,
  wrong_count int,
  unanswered_count int,
  total_marks numeric(10,2),
  obtained_marks numeric(10,2),
  percentage numeric(6,2),
  passed boolean
);
create index if not exists exam_attempts_exam_idx on public.exam_attempts (exam_id, obtained_marks desc);
create index if not exists exam_attempts_mobile_idx on public.exam_attempts (exam_id, mobile);
create index if not exists exam_attempts_started_idx on public.exam_attempts (started_at);

-- ---------- টেবিলের সুরক্ষা ----------
-- সাধারণ দর্শক (anon) কোনো টেবিল সরাসরি পড়তে বা লিখতে পারবে না।
-- সঠিক উত্তর শুধু সার্ভারের ফাংশনের ভেতরে থাকে।
alter table public.exams enable row level security;
alter table public.exam_questions enable row level security;
alter table public.exam_attempts enable row level security;

revoke all on public.exams from anon;
revoke all on public.exam_questions from anon;
revoke all on public.exam_attempts from anon;

grant all on public.exams to authenticated;
grant all on public.exam_questions to authenticated;
grant all on public.exam_attempts to authenticated;

drop policy if exists "admin all exams" on public.exams;
drop policy if exists "admin all exam_questions" on public.exam_questions;
drop policy if exists "admin all exam_attempts" on public.exam_attempts;
create policy "admin all exams" on public.exams for all to authenticated using (true) with check (true);
create policy "admin all exam_questions" on public.exam_questions for all to authenticated using (true) with check (true);
create policy "admin all exam_attempts" on public.exam_attempts for all to authenticated using (true) with check (true);

-- ---------- ভেতরের সহায়ক ফাংশন (বাইরে থেকে ডাকা যায় না) ----------
create or replace function public._mcq_norm_mobile(p text)
returns text language sql immutable set search_path = public, pg_temp as $$
  select case
    when d ~ '^8801[3-9][0-9]{8}$' then substr(d, 3)
    when d ~ '^01[3-9][0-9]{8}$' then d
    else null end
  from (select regexp_replace(translate(coalesce(p,''), '০১২৩৪৫৬৭৮৯', '0123456789'), '[^0-9]', '', 'g') as d) t
$$;

create or replace function public._mcq_clean_answers(p_exam bigint, p jsonb)
returns jsonb language sql stable set search_path = public, pg_temp as $$
  select coalesce(jsonb_object_agg(t.k, upper(t.v)), '{}'::jsonb)
  from (
    select key as k, value #>> '{}' as v
    from jsonb_each(case when jsonb_typeof(p) = 'object' then p else '{}'::jsonb end)
  ) t
  where upper(t.v) in ('A','B','C','D')
    and exists (select 1 from public.exam_questions q where q.exam_id = p_exam and q.id::text = t.k)
$$;

-- নম্বর হিসাব ও সংরক্ষণ। শুধু ভেতর থেকে ডাকা হয়।
create or replace function public._mcq_grade(p_attempt uuid, p_answers jsonb)
returns void language plpgsql security definer set search_path = public, pg_temp as $$
declare
  a public.exam_attempts;
  e public.exams;
  v_total int; v_marks numeric; v_ok int; v_bad int; v_none int; v_okm numeric; v_badm numeric; v_obt numeric;
begin
  select * into a from public.exam_attempts where id = p_attempt;
  select * into e from public.exams where id = a.exam_id;
  select count(*),
         coalesce(sum(s.marks), 0),
         count(*) filter (where s.ans is not null and s.ans = s.correct),
         count(*) filter (where s.ans is not null and s.ans <> s.correct),
         count(*) filter (where s.ans is null),
         coalesce(sum(s.marks) filter (where s.ans = s.correct), 0),
         coalesce(sum(s.marks) filter (where s.ans is not null and s.ans <> s.correct), 0)
    into v_total, v_marks, v_ok, v_bad, v_none, v_okm, v_badm
  from (
    select q.marks, q.correct::text as correct, p_answers ->> q.id::text as ans
    from public.exam_questions q where q.exam_id = a.exam_id
  ) s;
  v_obt := greatest(0, v_okm - v_badm * e.negative_marking);
  update public.exam_attempts set
    status = 'submitted',
    submitted_at = now(),
    answers = p_answers,
    total_questions = v_total,
    correct_count = v_ok,
    wrong_count = v_bad,
    unanswered_count = v_none,
    total_marks = v_marks,
    obtained_marks = round(v_obt, 2),
    percentage = case when v_marks > 0 then round(v_obt / v_marks * 100, 2) else 0 end,
    passed = case when e.pass_marks is null then null else v_obt >= e.pass_marks end
  where id = p_attempt;
end $$;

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
    'exam', jsonb_build_object('id', e.id, 'title', e.title, 'subject', e.subject,
            'duration_minutes', e.duration_minutes, 'negative_marking', e.negative_marking),
    'questions', coalesce((
      select jsonb_agg(jsonb_build_object('id', q.id, 'question', q.question,
             'a', q.option_a, 'b', q.option_b, 'c', q.option_c, 'd', q.option_d, 'marks', q.marks)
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
begin
  select * into e from public.exams where id = a.exam_id;
  v_review := e.show_answers = 'after_submit'
              or (e.show_answers = 'after_close' and e.ends_at is not null and now() > e.ends_at);
  return jsonb_build_object(
    'status', 'submitted',
    'attempt_id', a.id,
    'candidate_name', a.candidate_name,
    'exam_title', e.title,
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
    'review_available', v_review,
    'review', case when v_review then coalesce((
        select jsonb_agg(jsonb_build_object('id', q.id, 'question', q.question,
               'a', q.option_a, 'b', q.option_b, 'c', q.option_c, 'd', q.option_d,
               'correct', q.correct, 'selected', a.answers ->> q.id::text,
               'explanation', q.explanation) order by q.position, q.id)
        from public.exam_questions q where q.exam_id = a.exam_id), '[]'::jsonb)
      else null end
  );
end $$;

-- ---------- দর্শকের ব্যবহারের ফাংশন ----------
create or replace function public.list_published_exams()
returns jsonb language sql stable security definer set search_path = public, pg_temp as $$
  select coalesce(jsonb_agg(jsonb_build_object(
    'id', e.id, 'title', e.title, 'subject', e.subject, 'description', e.description,
    'duration_minutes', e.duration_minutes, 'negative_marking', e.negative_marking,
    'pass_marks', e.pass_marks, 'starts_at', e.starts_at, 'ends_at', e.ends_at,
    'access', e.access, 'price', e.price,
    'question_count', q.cnt, 'total_marks', q.tm) order by e.created_at desc), '[]'::jsonb)
  from public.exams e
  cross join lateral (select count(*) as cnt, coalesce(sum(marks), 0) as tm from public.exam_questions where exam_id = e.id) q
  where e.is_published and q.cnt > 0 and (e.ends_at is null or e.ends_at > now())
$$;

create or replace function public.start_mcq_exam(p_exam_id bigint, p_name text, p_mobile text, p_email text default null)
returns jsonb language plpgsql security definer set search_path = public, pg_temp as $$
declare
  e public.exams;
  a public.exam_attempts;
  v_name text := btrim(coalesce(p_name, ''));
  v_mobile text := public._mcq_norm_mobile(p_mobile);
  v_email text := nullif(btrim(coalesce(p_email, '')), '');
  v_prev int;
  v_deadline timestamptz;
begin
  if char_length(v_name) < 2 or char_length(v_name) > 80 then raise exception 'invalid_name'; end if;
  if v_mobile is null then raise exception 'invalid_mobile'; end if;
  if v_email is not null and (char_length(v_email) > 120 or v_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$') then
    raise exception 'invalid_email';
  end if;

  select * into e from public.exams where id = p_exam_id and is_published;
  if not found then raise exception 'exam_not_found'; end if;
  if e.access = 'paid' then raise exception 'paid_not_available'; end if;
  if e.starts_at is not null and now() < e.starts_at then raise exception 'not_started'; end if;
  if e.ends_at is not null and now() >= e.ends_at then raise exception 'exam_closed'; end if;
  if not exists (select 1 from public.exam_questions where exam_id = e.id) then raise exception 'no_questions'; end if;

  -- একই পরীক্ষা চলমান থাকলে সেটাই ফেরত (ডুপ্লিকেট চেষ্টা হয় না)
  select * into a from public.exam_attempts
   where exam_id = e.id and mobile = v_mobile and status = 'in_progress' and deadline > now()
   order by started_at desc limit 1;
  if found then return public._mcq_exam_payload(a); end if;

  -- অপব্যবহার ঠেকানো
  if (select count(*) from public.exam_attempts where mobile = v_mobile and started_at > now() - interval '10 minutes') >= 5 then
    raise exception 'too_many';
  end if;
  if (select count(*) from public.exam_attempts where started_at > now() - interval '1 minute') >= 300 then
    raise exception 'busy';
  end if;

  select count(*) into v_prev from public.exam_attempts where exam_id = e.id and mobile = v_mobile;
  if e.max_attempts is not null and v_prev >= e.max_attempts then raise exception 'attempt_limit'; end if;

  v_deadline := least(now() + make_interval(mins => e.duration_minutes), coalesce(e.ends_at, 'infinity'::timestamptz));
  insert into public.exam_attempts (exam_id, candidate_name, mobile, email, deadline)
  values (e.id, v_name, v_mobile, v_email, v_deadline)
  returning * into a;
  return public._mcq_exam_payload(a);
end $$;

create or replace function public.resume_mcq_exam(p_attempt uuid, p_token uuid)
returns jsonb language plpgsql security definer set search_path = public, pg_temp as $$
declare a public.exam_attempts;
begin
  select * into a from public.exam_attempts where id = p_attempt and token = p_token for update;
  if not found then raise exception 'not_found'; end if;
  if a.status = 'in_progress' and now() > a.deadline then
    perform public._mcq_grade(a.id, a.answers);
    select * into a from public.exam_attempts where id = a.id;
  end if;
  if a.status = 'submitted' then return public._mcq_result_json(a); end if;
  return public._mcq_exam_payload(a);
end $$;

create or replace function public.save_mcq_answers(p_attempt uuid, p_token uuid, p_answers jsonb)
returns jsonb language plpgsql security definer set search_path = public, pg_temp as $$
declare a public.exam_attempts;
begin
  select * into a from public.exam_attempts where id = p_attempt and token = p_token for update;
  if not found then raise exception 'not_found'; end if;
  if a.status <> 'in_progress' then return jsonb_build_object('ok', false, 'status', 'submitted'); end if;
  if now() > a.deadline then return jsonb_build_object('ok', false, 'status', 'expired'); end if;
  update public.exam_attempts
     set answers = a.answers || public._mcq_clean_answers(a.exam_id, p_answers)
   where id = a.id;
  return jsonb_build_object('ok', true, 'server_now', now());
end $$;

create or replace function public.submit_mcq_exam(p_attempt uuid, p_token uuid, p_answers jsonb default '{}'::jsonb)
returns jsonb language plpgsql security definer set search_path = public, pg_temp as $$
declare
  a public.exam_attempts;
  v_ans jsonb;
begin
  select * into a from public.exam_attempts where id = p_attempt and token = p_token for update;
  if not found then raise exception 'not_found'; end if;
  if a.status = 'submitted' then return public._mcq_result_json(a); end if;  -- দ্বিতীয়বার জমা হয় না
  if now() <= a.deadline + interval '20 seconds' then
    v_ans := a.answers || public._mcq_clean_answers(a.exam_id, p_answers);
  else
    v_ans := a.answers;  -- দেরিতে জমা: শুধু সময়মতো সংরক্ষিত উত্তর গণনা হবে
  end if;
  perform public._mcq_grade(a.id, v_ans);
  select * into a from public.exam_attempts where id = a.id;
  return public._mcq_result_json(a);
end $$;

create or replace function public.get_mcq_result(p_attempt uuid, p_token uuid)
returns jsonb language plpgsql security definer set search_path = public, pg_temp as $$
declare a public.exam_attempts;
begin
  select * into a from public.exam_attempts where id = p_attempt and token = p_token for update;
  if not found then raise exception 'not_found'; end if;
  if a.status = 'in_progress' and now() > a.deadline then
    perform public._mcq_grade(a.id, a.answers);
    select * into a from public.exam_attempts where id = a.id;
  end if;
  if a.status <> 'submitted' then raise exception 'in_progress'; end if;
  return public._mcq_result_json(a);
end $$;

-- ---------- ফাংশনের অনুমতি ----------
revoke all on function public._mcq_norm_mobile(text) from public, anon, authenticated;
revoke all on function public._mcq_clean_answers(bigint, jsonb) from public, anon, authenticated;
revoke all on function public._mcq_grade(uuid, jsonb) from public, anon, authenticated;
revoke all on function public._mcq_exam_payload(public.exam_attempts) from public, anon, authenticated;
revoke all on function public._mcq_result_json(public.exam_attempts) from public, anon, authenticated;

revoke all on function public.list_published_exams() from public;
revoke all on function public.start_mcq_exam(bigint, text, text, text) from public;
revoke all on function public.resume_mcq_exam(uuid, uuid) from public;
revoke all on function public.save_mcq_answers(uuid, uuid, jsonb) from public;
revoke all on function public.submit_mcq_exam(uuid, uuid, jsonb) from public;
revoke all on function public.get_mcq_result(uuid, uuid) from public;

grant execute on function public.list_published_exams() to anon, authenticated;
grant execute on function public.start_mcq_exam(bigint, text, text, text) to anon, authenticated;
grant execute on function public.resume_mcq_exam(uuid, uuid) to anon, authenticated;
grant execute on function public.save_mcq_answers(uuid, uuid, jsonb) to anon, authenticated;
grant execute on function public.submit_mcq_exam(uuid, uuid, jsonb) to anon, authenticated;
grant execute on function public.get_mcq_result(uuid, uuid) to anon, authenticated;
