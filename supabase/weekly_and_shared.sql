-- সাপ্তাহিক মডেল টেস্ট ও একই প্রশ্নে শেয়ার করা পরীক্ষা। Supabase SQL Editor-এ একবার চালান।
alter table public.exams add column if not exists share_code text unique;
alter table public.exams add column if not exists auto_key text unique;

-- সপ্তাহ শুরু শুক্রবার (ঢাকা সময়)। প্রথম ভিজিটে সেই সপ্তাহের পরীক্ষা তৈরি হয়।
create or replace function public.ensure_weekly_model_test()
returns bigint language plpgsql security definer set search_path = public, pg_temp as $$
declare d date := (now() at time zone 'Asia/Dhaka')::date; wk date; v_key text; v_exam bigint;
  v_total int; v_each int; v_ids bigint[];
begin
  wk := d - ((extract(isodow from d)::int + 2) % 7);
  v_key := 'weekly-' || wk;
  perform pg_advisory_xact_lock(hashtext(v_key));
  select id into v_exam from public.exams where auto_key = v_key;
  if v_exam is not null then return v_exam; end if;

  -- BPSC মানবণ্টন: বাংলা ২০, ইংরেজি ২০, সাধারণ জ্ঞান ২০, টেকনিক্যাল ৪০; প্রশ্ন কম থাকলে অর্ধেক (৫০)
  foreach v_total in array array[100, 50] loop
    v_each := v_total / 5;
    select array_agg(id) into v_ids from (
      select id, part, row_number() over (partition by part order by random()) as rn from (
        select distinct on (public._mcq_qkey(b.question)) b.id,
          case when s.grp = 'বাংলা' then 1 when s.grp = 'ইংরেজি' then 2
               when s.grp = 'সাধারণ জ্ঞান' and (s.name like '%বাংলাদেশ%' or s.name like '%আন্তর্জাতিক%') then 3
               when s.grp = 'নার্সিং টেকনিক্যাল' then 4 end as part
        from public.question_bank b join public.mcq_subjects s on s.name = b.subject
        order by public._mcq_qkey(b.question), random()
      ) u where part is not null
    ) t where rn <= case when part = 4 then v_each * 2 else v_each end;
    exit when coalesce(cardinality(v_ids), 0) = v_total;
    v_ids := null;
  end loop;
  if v_ids is null then return null; end if;

  insert into public.exams (title, exam_type, duration_minutes, max_attempts, is_published, negative_marking, auto_key, description)
  values ('সাপ্তাহিক মডেল টেস্ট (' || to_char(wk, 'DD-MM-YYYY') || ')', 'model',
          case v_total when 100 then 60 else 30 end, 1, true, 0.5, v_key,
          'BPSC মানবণ্টনে ' || v_total || ' নম্বর · ভুল উত্তরে ০.৫০ কাটা')
  returning id into v_exam;
  insert into public.exam_questions (exam_id, position, question, option_a, option_b, option_c, option_d, correct, explanation, subject, topic, difficulty, marks)
  select v_exam, row_number() over (order by s.grp, random()), b.question, b.option_a, b.option_b, b.option_c, b.option_d, b.correct, b.explanation, b.subject, b.topic, b.difficulty, 1
  from public.question_bank b join public.mcq_subjects s on s.name = b.subject where b.id = any(v_ids);
  return v_exam;
end $$;

create or replace function public.create_shared_exam(p_subject text, p_topic text, p_group text, p_count int)
returns text language plpgsql security definer set search_path = public, pg_temp as $$
declare v_exam bigint; v_ids bigint[]; v_n int; v_code text := replace(gen_random_uuid()::text, '-', '');
  v_sub text := nullif(btrim(coalesce(p_subject,'')),'');
begin
  if p_count is null or p_count not in (10,20,30,50,100,200) then raise exception 'no_questions'; end if;
  if (select count(*) from public.exams where share_code is not null and created_at > now() - interval '1 minute') >= 30 then raise exception 'busy'; end if;
  select array_agg(id order by rn, r) into v_ids from (
    select id, r, row_number() over (partition by subject, topic order by r) as rn from (
      select distinct on (public._mcq_qkey(question)) id, subject, topic, random() as r
      from public.question_bank where (v_sub is null or subject = v_sub) and (nullif(p_topic,'') is null or topic = p_topic)
        and (nullif(p_group,'') is null or subject in (select name from public.mcq_subjects where grp = any(string_to_array(p_group, ','))))
      order by public._mcq_qkey(question), random()
    ) u
  ) t;
  v_ids := v_ids[1:p_count];
  v_n := coalesce(cardinality(v_ids), 0);
  if v_n = 0 then raise exception 'no_questions'; end if;
  insert into public.exams (title, subject, exam_type, duration_minutes, max_attempts, is_published, is_auto, negative_marking, share_code)
  values ('বন্ধুদের সাথে পরীক্ষা', v_sub, 'model', v_n, 1, false, true, public.mcq_bank_negative(), v_code) returning id into v_exam;
  insert into public.exam_questions (exam_id, position, question, option_a, option_b, option_c, option_d, correct, explanation, subject, topic, difficulty, marks)
  select v_exam, row_number() over (order by random()), question, option_a, option_b, option_c, option_d, correct, explanation, subject, topic, difficulty, 1
  from public.question_bank where id = any(v_ids);
  return v_code;
end $$;

create or replace function public.start_shared_exam(p_code text, p_name text, p_mobile text, p_email text default null)
returns jsonb language plpgsql security definer set search_path = public, pg_temp as $$
declare a public.exam_attempts; e public.exams;
  v_name text := btrim(coalesce(p_name,'')); v_mobile text := public._mcq_norm_mobile(p_mobile);
begin
  if char_length(v_name) < 2 or char_length(v_name) > 80 then raise exception 'invalid_name'; end if;
  if v_mobile is null then raise exception 'invalid_mobile'; end if;
  select * into e from public.exams where share_code = p_code;
  if e.id is null then raise exception 'no_questions'; end if;
  if (select count(*) from public.exam_attempts where exam_id = e.id and mobile = v_mobile) >= 1 then raise exception 'too_many'; end if;
  if (select count(*) from public.exam_attempts where started_at > now() - interval '1 minute') >= 300 then raise exception 'busy'; end if;
  insert into public.exam_attempts (exam_id, candidate_name, mobile, email, deadline)
  values (e.id, v_name, v_mobile, nullif(btrim(coalesce(p_email,'')),''), now() + make_interval(mins => e.duration_minutes)) returning * into a;
  return public._mcq_exam_payload(a);
end $$;

grant execute on function public.ensure_weekly_model_test() to anon, authenticated;
grant execute on function public.create_shared_exam(text, text, text, int) to anon, authenticated;
grant execute on function public.start_shared_exam(text, text, text, text) to anon, authenticated;
