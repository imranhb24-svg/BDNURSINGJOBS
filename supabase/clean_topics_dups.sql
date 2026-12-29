-- ছোট টপিক এক করা ও ডুপ্লিকেট সরানো। একবার চালান; আবার চালানো নিরাপদ।
-- সরানো প্রশ্ন question_bank_removed টেবিলে জমা থাকে।
begin;
create or replace function public._mcq_topic(s text, t text) returns text language sql immutable as $$
select case
 when s = 'বাংলা' then case
  when t ~ 'কারক|বিভক্তি' then 'কারক'
  when t ~ 'সমাস' then 'সমাস'
  when t ~ 'সন্ধি' then 'সন্ধি'
  when t in ('ভাষা ও বাংলা ব্যাকরণ','ধ্বনি ও বর্ণ','ণ-ত্ব ও ষ-ত্ব বিধান','শব্দ ও শব্দের উৎস','পদ প্রকরণ','লিঙ্গ, বচন ও পদাশ্রিত নির্দেশক','ধাতু, প্রকৃতি ও প্রত্যয়','উপসর্গ ও অনুসর্গ','ক্রিয়ার কাল','বাক্য, বাচ্য ও উক্তি','যতিচিহ্ন','বানান ও বাক্য শুদ্ধি','পরিভাষা','বাগ্‌ধারা','সমার্থক ও বিপরীত শব্দ','সমোচ্চারিত শব্দ','এক কথায় প্রকাশ','সাহিত্যের যুগ বিভাগ','প্রাচীন ও মধ্যযুগ','আধুনিক যুগের কবি ও সাহিত্যিক','গদ্য ও নাটক','ছদ্মনাম ও উপাধি','পত্রিকা ও সাময়িকী','উক্তি ও চরিত্র') then t
  when t ~ 'ণ-ত্ব|ষ-ত্ব' then 'ণ-ত্ব ও ষ-ত্ব বিধান'
  when t ~ 'প্রবাদ|বাগধারা|বাগ্‌ধারা' then 'বাগ্‌ধারা'
  when t ~ 'সমার্থক|বিপরীত|প্রতিশব্দ' then 'সমার্থক ও বিপরীত শব্দ'
  when t ~ 'উপসর্গ|অনুসর্গ' then 'উপসর্গ ও অনুসর্গ'
  when t ~ 'প্রত্যয়|ধাতু|প্রকৃতি' then 'ধাতু, প্রকৃতি ও প্রত্যয়'
  when t ~ 'তৎসম|তদ্ভব|দেশি|বিদেশি|^শব্দ' then 'শব্দ ও শব্দের উৎস'
  when t ~ 'কাল$' then 'ক্রিয়ার কাল'
  when t ~ '^ক্রিয়া|বিশেষ্য|বিশেষণ|সর্বনাম|অব্যয়|^পদ' then 'পদ প্রকরণ'
  when t ~ 'লিঙ্গ|বচন|পদাশ্রিত' then 'লিঙ্গ, বচন ও পদাশ্রিত নির্দেশক'
  when t ~ 'বাচ্য|উক্তি|^বাক্য' then 'বাক্য, বাচ্য ও উক্তি'
  when t ~ 'ধ্বনি|বর্ণ' then 'ধ্বনি ও বর্ণ'
  when t in ('ভাষা','বাংলা ভাষা','ব্যাকরণ','ভাষারীতি') then 'ভাষা ও বাংলা ব্যাকরণ'
  else t end
 when s = 'English' then case
  when t ~* 'right form|tense' then 'Tense & Right Form of Verb'
  when t ~* 'article|determiner' then 'Article & Determiner'
  when t ~* 'preposition' then 'Preposition'
  when t ~* 'voice' then 'Voice'
  when t ~* 'narration|speech.*(direct|indirect)|direct|indirect' then 'Narration'
  when t ~* 'synonym|antonym' then 'Synonym & Antonym'
  when t ~* 'idiom|phrases' then 'Idioms & Phrases'
  when t ~* 'noun|pronoun|adjective|adverb|verb|conjunction|interjection|parts of speech' then 'Parts of Speech'
  when t ~* '^(number|gender)' then 'Number & Gender'
  else t end
 else t end $$;

create or replace function public._mcq_dkey(q text, a text, b text, c text, d text, cor text, ex text) returns text language sql immutable as $$
select case when nullif(btrim(ex),'') is null then public._mcq_qkey(q) else md5(
  (select string_agg(lower(btrim(o)),'|' order by lower(btrim(o))) from unnest(array[a,b,c,d]) o)
  || '#' || lower(btrim(case cor when 'A' then a when 'B' then b when 'C' then c else d end))
  || '#' || public._mcq_qkey(ex)) end $$;

create or replace function public._mcq_clean() returns trigger language plpgsql security definer set search_path = public, pg_temp as $$
begin
  if new.subject in ('বাংলা ব্যাকরণ','বাংলা সাহিত্য') then new.subject := 'বাংলা'; end if;
  new.topic := public._mcq_topic(new.subject, btrim(new.topic));
  if tg_op = 'INSERT' and exists (select 1 from question_bank x where
     public._mcq_qkey(x.question) = public._mcq_qkey(new.question)
     or public._mcq_dkey(x.question,x.option_a,x.option_b,x.option_c,x.option_d,x.correct,x.explanation)
      = public._mcq_dkey(new.question,new.option_a,new.option_b,new.option_c,new.option_d,new.correct,new.explanation))
  then return null; end if;
  return new;
end $$;
drop trigger if exists question_bank_zz_clean on public.question_bank;
create trigger question_bank_zz_clean before insert or update of subject, topic on public.question_bank
  for each row execute function public._mcq_clean();

update public.question_bank set topic = topic;

create table if not exists public.question_bank_removed (like public.question_bank);
alter table public.question_bank_removed enable row level security;
revoke all on public.question_bank_removed from anon, authenticated;
with d as (
  select id, row_number() over (partition by public._mcq_qkey(question) order by id) a,
    row_number() over (partition by public._mcq_dkey(question,option_a,option_b,option_c,option_d,correct,explanation) order by id) b
  from public.question_bank),
gone as (delete from public.question_bank q using d where q.id = d.id and (d.a > 1 or d.b > 1) returning q.*)
insert into public.question_bank_removed select * from gone;

insert into public.mcq_topics(subject, name)
  select distinct subject, topic from public.question_bank where subject in (select name from public.mcq_subjects) and btrim(coalesce(topic,'')) <> ''
  on conflict do nothing;
delete from public.mcq_topics where public._mcq_topic(subject, name) <> name;
commit;
