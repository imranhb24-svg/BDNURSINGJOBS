-- প্রশ্নব্যাংক থেকে বিষয়ভিত্তিক পরীক্ষা ও মডেল টেস্ট। mcq_exams.sql, mcq_upgrade.sql, mcq_payments.sql-এর পরে চালান।
-- শুধু যোগ করে; আগের কোনো তথ্য মোছে না। আবার চালানো নিরাপদ।
alter table public.exams add column if not exists is_auto boolean not null default false;
create index if not exists exams_auto_idx on public.exams (is_auto, created_at desc);

create table if not exists public.mcq_subjects (name text primary key check (btrim(name) <> ''));
create table if not exists public.mcq_topics (subject text not null references public.mcq_subjects(name) on update cascade on delete cascade,
  name text not null check (btrim(name) <> ''), primary key (subject, name));
insert into public.mcq_subjects(name) values ('Medical & Surgical Nursing'),('Fundamentals of Nursing'),('Pediatric Nursing'),
 ('Obstetrics & Gynecology Nursing'),('Community Health Nursing'),('Psychiatric Nursing'),('Anatomy & Physiology'),('Pharmacology'),
 ('Nursing Management'),('Research & Statistics'),('English'),('General Knowledge'),('Computer & ICT') on conflict do nothing;
alter table public.mcq_subjects add column if not exists grp text not null default 'নার্সিং টেকনিক্যাল';
insert into public.mcq_subjects(name, grp) values ('বাংলা','বাংলা'),('গত বছরের প্রশ্ন','গত বছরের প্রশ্ন') on conflict do nothing;
update public.mcq_subjects set grp = 'ইংরেজি' where name = 'English';
update public.mcq_subjects set grp = 'সাধারণ জ্ঞান' where name in ('General Knowledge','Computer & ICT');
alter table public.mcq_subjects enable row level security;
alter table public.mcq_topics enable row level security;
revoke all on public.mcq_subjects, public.mcq_topics from anon;
grant all on public.mcq_subjects, public.mcq_topics to authenticated;
drop policy if exists "admin subjects" on public.mcq_subjects;
drop policy if exists "admin topics" on public.mcq_topics;
create policy "admin subjects" on public.mcq_subjects for all to authenticated using (public.is_mcq_admin()) with check (public.is_mcq_admin());
create policy "admin topics" on public.mcq_topics for all to authenticated using (public.is_mcq_admin()) with check (public.is_mcq_admin());

create or replace function public._mcq_qkey(t text) returns text language sql immutable as $$
  select md5(btrim(regexp_replace(lower(t), '[[:space:]?।.:]+', ' ', 'g'))) $$;
create index if not exists question_bank_qkey_idx on public.question_bank (public._mcq_qkey(question));

create or replace function public.mcq_bank_counts() returns jsonb language sql stable security definer set search_path = public, pg_temp as $$
  select coalesce(jsonb_agg(jsonb_build_object('subject', s, 'total', n) order by s), '[]'::jsonb) from (
    select s, sum(n) as n from (
      select name as s, 0 as n from public.mcq_subjects
      union all select subject, count(*) from public.question_bank where nullif(btrim(subject),'') is not null group by subject
    ) x group by s) y $$;

-- কোন প্রশ্নগুলো ব্যাংকে আগে থেকেই আছে (আপলোডের সময় যাচাই)
create or replace function public.admin_bank_existing(p_questions text[]) returns text[] language plpgsql stable security definer set search_path = public, pg_temp as $$
begin
  if not public.is_mcq_admin() then raise exception 'forbidden'; end if;
  return array(select q from unnest(p_questions) q where exists
    (select 1 from public.question_bank b where public._mcq_qkey(b.question) = public._mcq_qkey(q)));
end $$;

create or replace function public.admin_bank_duplicates() returns setof public.question_bank language plpgsql stable security definer set search_path = public, pg_temp as $$
begin
  if not public.is_mcq_admin() then raise exception 'forbidden'; end if;
  return query select b.* from public.question_bank b where public._mcq_qkey(b.question) in
    (select public._mcq_qkey(question) from public.question_bank group by 1 having count(*) > 1)
    order by public._mcq_qkey(b.question), b.id limit 200;
end $$;

-- বিষয়ভিত্তিক ও মডেল টেস্টের নেগেটিভ মার্ক (অ্যাডমিন থেকে বদলানো যায়)
create table if not exists public.mcq_bank_settings (
  id int primary key default 1 check (id = 1),
  negative_marking numeric(4,2) not null default 0 check (negative_marking between 0 and 1));
insert into public.mcq_bank_settings(id) values (1) on conflict do nothing;
alter table public.mcq_bank_settings enable row level security;
revoke all on public.mcq_bank_settings from anon;
grant all on public.mcq_bank_settings to authenticated;
drop policy if exists "admin bank settings" on public.mcq_bank_settings;
create policy "admin bank settings" on public.mcq_bank_settings for all to authenticated using (public.is_mcq_admin()) with check (public.is_mcq_admin());
create or replace function public.mcq_bank_negative() returns numeric language sql stable security definer set search_path = public, pg_temp as $$
  select coalesce((select negative_marking from public.mcq_bank_settings where id = 1), 0) $$;
revoke all on function public.mcq_bank_negative() from public;
grant execute on function public.mcq_bank_negative() to anon, authenticated;

-- পরীক্ষা শুরু: p_subject ফাঁকা হলে মডেল টেস্ট (সব বিষয় থেকে সমান হারে)।
-- সময়: প্রতি প্রশ্নে ১ মিনিট, নম্বর: প্রতি প্রশ্নে ১, নেগেটিভ মার্ক: অ্যাডমিনের সেটিং অনুযায়ী।
drop function if exists public.start_bank_exam(text,int,text,text,text);
drop function if exists public.start_bank_exam(text,int,text,text,text,text);
create or replace function public.start_bank_exam(p_subject text, p_count int, p_name text, p_mobile text, p_email text default null, p_topic text default null, p_group text default null)
returns jsonb language plpgsql security definer set search_path = public, pg_temp as $$
declare
  a public.exam_attempts; v_exam bigint; v_ids bigint[];
  v_name text := btrim(coalesce(p_name,'')); v_mobile text := public._mcq_norm_mobile(p_mobile);
  v_email text := nullif(btrim(coalesce(p_email,'')),''); v_sub text := nullif(btrim(coalesce(p_subject,'')),''); v_n int;
begin
  if char_length(v_name) < 2 or char_length(v_name) > 80 then raise exception 'invalid_name'; end if;
  if v_mobile is null then raise exception 'invalid_mobile'; end if;
  if v_email is not null and (char_length(v_email) > 120 or v_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$') then raise exception 'invalid_email'; end if;
  if p_count is null or p_count not in (10,20,30,50,100,200) then raise exception 'no_questions'; end if;
  if (select count(*) from public.exam_attempts where mobile = v_mobile and started_at > now() - interval '10 minutes') >= 5 then raise exception 'too_many'; end if;
  if (select count(*) from public.exam_attempts where started_at > now() - interval '1 minute') >= 300 then raise exception 'busy'; end if;

  -- একই লেখার প্রশ্ন একবারই; প্রতিটি বিষয় থেকে পালাক্রমে
  select array_agg(id order by rn, r) into v_ids from (
    select id, r, row_number() over (partition by subject, topic order by r) as rn from (
      select distinct on (public._mcq_qkey(question)) id, subject, topic, random() as r
      from public.question_bank where (v_sub is null or subject = v_sub) and (nullif(p_topic,'') is null or topic = p_topic)
        and (nullif(p_group,'') is null or subject in (select name from public.mcq_subjects where grp = p_group))
      order by public._mcq_qkey(question), random()
    ) u
  ) t;
  v_ids := v_ids[1:p_count];
  v_n := coalesce(cardinality(v_ids), 0);
  if v_n = 0 then raise exception 'no_questions'; end if;

  insert into public.exams (title, subject, exam_type, duration_minutes, max_attempts, is_published, is_auto, negative_marking)
  values (case when v_sub is null then coalesce(nullif(p_group,'') || ' পূর্ণাঙ্গ পরীক্ষা', 'মডেল টেস্ট') else left(coalesce(nullif(p_topic,''), v_sub) || ' পরীক্ষা', 200) end, v_sub,
          case when v_sub is null then 'model' else 'subject' end, v_n, 1, false, true, public.mcq_bank_negative()) returning id into v_exam;
  insert into public.exam_questions (exam_id, position, question, option_a, option_b, option_c, option_d, correct, explanation, subject, topic, difficulty, marks)
  select v_exam, row_number() over (order by random()), question, option_a, option_b, option_c, option_d, correct, explanation, subject, topic, difficulty, 1
  from public.question_bank where id = any(v_ids);
  insert into public.exam_attempts (exam_id, candidate_name, mobile, email, deadline)
  values (v_exam, v_name, v_mobile, v_email, now() + make_interval(mins => v_n)) returning * into a;
  return public._mcq_exam_payload(a);
end $$;

revoke all on function public.mcq_bank_counts(), public.start_bank_exam(text,int,text,text,text,text,text) from public;
grant execute on function public.mcq_bank_counts(), public.start_bank_exam(text,int,text,text,text,text,text) to anon, authenticated;
revoke all on function public.admin_bank_existing(text[]), public.admin_bank_duplicates() from public, anon;
grant execute on function public.admin_bank_existing(text[]), public.admin_bank_duplicates() to authenticated;

-- পড়ার অংশ: বিভাগ, বিষয়, টপিক ও প্রশ্ন (উত্তর ও ব্যাখ্যাসহ)
create or replace function public.mcq_study_index() returns jsonb language sql stable security definer set search_path = public, pg_temp as $$
  select coalesce(jsonb_agg(jsonb_build_object('grp', s.grp, 'subject', s.name,
    'total', (select count(*) from public.question_bank b where b.subject = s.name),
    'topics', coalesce((select jsonb_agg(jsonb_build_object('topic', x.t, 'total', x.n) order by x.t) from (
        select t, sum(n) as n from (
          select name as t, 0 as n from public.mcq_topics where subject = s.name
          union all select topic, count(*) from public.question_bank where subject = s.name and nullif(btrim(topic),'') is not null group by topic
        ) u group by t) x), '[]'::jsonb)
  ) order by s.name), '[]'::jsonb) from public.mcq_subjects s $$;

create or replace function public.mcq_study_questions(p_subject text, p_topic text default null, p_page int default 0)
returns jsonb language sql stable security definer set search_path = public, pg_temp as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', id, 'question', question, 'a', option_a, 'b', option_b, 'c', option_c, 'd', option_d,
    'correct', correct, 'explanation', explanation) order by id), '[]'::jsonb)
  from (select * from public.question_bank where subject = p_subject and (p_topic is null or topic = p_topic)
        order by id limit 20 offset greatest(0, least(coalesce(p_page,0), 5000)) * 20) q $$;

revoke all on function public.mcq_study_index(), public.mcq_study_questions(text,text,int) from public;
grant execute on function public.mcq_study_index(), public.mcq_study_questions(text,text,int) to anon, authenticated;

-- সিনিয়র স্টাফ নার্স প্রিলি প্রস্তুতির টপিক (অ্যাডমিন থেকে যোগ-বাদ করা যায়)
insert into public.mcq_subjects(name, grp) values ('বাংলাদেশ বিষয়াবলি','সাধারণ জ্ঞান'),('আন্তর্জাতিক বিষয়াবলি','সাধারণ জ্ঞান'),('সাধারণ বিজ্ঞান ও ICT','সাধারণ জ্ঞান') on conflict do nothing;
-- অব্যবহৃত পুরনো দুটি বিষয় সরানো (প্রশ্ন থাকলে সরবে না)
delete from public.mcq_subjects s where name in ('General Knowledge','Computer & ICT') and not exists (select 1 from public.question_bank b where b.subject = s.name);
insert into public.mcq_topics(subject, name) select 'বাংলা', t from unnest(array['ভাষা ও বাংলা ব্যাকরণ','ধ্বনি ও বর্ণ','ণ-ত্ব ও ষ-ত্ব বিধান','সন্ধি','শব্দ ও শব্দের উৎস','পদ প্রকরণ','লিঙ্গ, বচন ও পদাশ্রিত নির্দেশক','ধাতু, প্রকৃতি ও প্রত্যয়','উপসর্গ ও অনুসর্গ','সমাস','কারক ও বিভক্তি','ক্রিয়ার কাল','বাক্য, বাচ্য ও উক্তি','যতিচিহ্ন','বানান ও বাক্য শুদ্ধি','পরিভাষা','বাগ্‌ধারা','সমার্থক ও বিপরীত শব্দ','সমোচ্চারিত শব্দ','এক কথায় প্রকাশ','সাহিত্যের যুগ বিভাগ','প্রাচীন ও মধ্যযুগ','আধুনিক যুগের কবি ও সাহিত্যিক','গদ্য ও নাটক','ছদ্মনাম ও উপাধি','পত্রিকা ও সাময়িকী','উক্তি ও চরিত্র']) t on conflict do nothing;
insert into public.mcq_topics(subject, name) select 'English', t from unnest(array['Parts of Speech','Article & Determiner','Number & Gender','Tense & Right Form of Verb','Preposition','Linkers','Fill in the Blanks','Sentence Correction','Transformation of Sentences','Voice','Narration','Degree','Idioms & Phrases','One Word Substitution','Word Meaning','Synonym & Antonym','Spelling','English Literature']) t on conflict do nothing;
insert into public.mcq_topics(subject, name) select 'বাংলাদেশ বিষয়াবলি', t from unnest(array['ভূগোল ও ভূ-প্রকৃতি','জাতীয় বিষয়াবলি','ভাষা আন্দোলন ও মুক্তিযুদ্ধ','স্বাধীনতা পরবর্তী ইতিহাস','গুরুত্বপূর্ণ ব্যক্তিত্ব','সংবিধান','প্রাকৃতিক ও খনিজ সম্পদ','জলবায়ু ও পরিবেশ','কৃষি, শিল্প ও বাণিজ্য','জনশুমারি ও সমীক্ষা','সাম্প্রতিক বাংলাদেশ']) t on conflict do nothing;
insert into public.mcq_topics(subject, name) select 'আন্তর্জাতিক বিষয়াবলি', t from unnest(array['পররাষ্ট্রনীতি ও আন্তর্জাতিক সম্পর্ক','জাতিসংঘ ও অঙ্গসংস্থা','আন্তর্জাতিক আর্থিক প্রতিষ্ঠান','আঞ্চলিক ও আন্তর্জাতিক সংস্থা','বিখ্যাত ব্যক্তি ও স্থান','সম্মেলন ও পুরস্কার','সাম্প্রতিক আন্তর্জাতিক']) t on conflict do nothing;
insert into public.mcq_topics(subject, name) select 'সাধারণ বিজ্ঞান ও ICT', t from unnest(array['স্বাস্থ্য, রোগ ও মানবদেহ','দৈনন্দিন বিজ্ঞান','খাদ্য, পুষ্টি ও ভিটামিন','কম্পিউটার ও তথ্য প্রযুক্তি']) t on conflict do nothing;
