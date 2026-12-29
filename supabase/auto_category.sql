-- প্রশ্ন নিজে থেকে সঠিক বিষয় ও টপিকে যাবে। mcq_bank_exam.sql ও merge_topics.sql-এর পরে একবার চালান।
-- কোনো প্রশ্ন মোছে না। আবার চালানো নিরাপদ।
create or replace function public._mcq_autocat() returns trigger language plpgsql security definer set search_path = public, pg_temp as $$
declare s text := nullif(btrim(new.subject),''); t text := nullif(btrim(new.topic),''); v text;
begin
  -- বিষয়ের অন্য নাম
  if s in ('বাংলা ব্যাকরণ','বাংলা সাহিত্য') then s := 'বাংলা';
  elsif lower(s) in ('ইংরেজি','english grammar') then s := 'English';
  end if;
  -- বিষয়ের ঘরে টপিকের নাম লেখা হলে
  if t is null and s is not null and not exists (select 1 from mcq_subjects where name = s)
     and (s in ('ভাষা','বর্তমান কাল','অতীত কাল','ভবিষ্যৎ কাল') or exists (select 1 from mcq_topics where lower(name) = lower(s))) then
    t := s; s := null;
  end if;
  -- টপিকের অন্য নাম
  if t in ('বর্তমান কাল','অতীত কাল','ভবিষ্যৎ কাল','কাল') then t := 'ক্রিয়ার কাল';
  elsif t = 'ভাষা' then t := 'ভাষা ও বাংলা ব্যাকরণ';
  elsif t in ('সমার্থক শব্দ','বিপরীত শব্দ') then t := 'সমার্থক ও বিপরীত শব্দ';
  elsif t in ('Synonym','Antonym') then t := 'Synonym & Antonym';
  elsif t = 'Tense' then t := 'Tense & Right Form of Verb';
  elsif t = 'Article' then t := 'Article & Determiner';
  end if;
  -- টপিক দেখে বিষয় ঠিক করা
  if t is not null then
    select name into v from mcq_topics where lower(name) = lower(t) limit 1;
    if v is not null then
      t := v;
      if not exists (select 1 from mcq_topics where subject = s and name = t) then
        select subject into s from mcq_topics where name = t order by subject limit 1;
      end if;
    end if;
  end if;
  new.subject := s; new.topic := t; return new;
end $$;
drop trigger if exists question_bank_autocat on public.question_bank;
create trigger question_bank_autocat before insert or update of subject, topic on public.question_bank
  for each row execute function public._mcq_autocat();
-- আগের প্রশ্নগুলোও ঠিক করা
update public.question_bank set subject = subject;
delete from public.mcq_subjects s where name = 'বাংলা ব্যাকরণ' and not exists (select 1 from public.question_bank b where b.subject = s.name);
