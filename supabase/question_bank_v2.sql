-- প্রশ্নব্যাংক v2: ৫১টি টপিক, রিভিউ তালিকা, পরিবর্তনের ইতিহাস। আগের সব SQL-এর পরে চালান।
-- চালানোর আগে Supabase ব্যাকআপ নিন। কোনো প্রশ্ন মোছে না। আবার চালানো নিরাপদ।
-- সতর্কতা: এরপর auto_category / clean_topics_dups / merge_topics / mcq_bank_exam আবার চালাবেন না।
begin;
create table if not exists public.question_bank_backup_v2 as select * from public.question_bank;
alter table public.question_bank add column if not exists subtopic text, add column if not exists source text;

-- পুরনো ট্রিগার নতুন টপিকের নাম বদলে দিত এবং ডুপ্লিকেট নীরবে বাদ দিত
drop trigger if exists question_bank_autocat on public.question_bank;
drop trigger if exists question_bank_zz_clean on public.question_bank;

create table if not exists public.question_review (
  id bigint generated always as identity primary key, data jsonb not null,
  confidence text not null default 'low', created_at timestamptz not null default now());
create table if not exists public.question_bank_history (
  id bigint generated always as identity primary key, question_id bigint not null, action text not null,
  old_row jsonb not null, changed_by uuid default auth.uid(), changed_at timestamptz not null default now());
alter table public.question_review enable row level security;
alter table public.question_bank_history enable row level security;
alter table public.question_bank_backup_v2 enable row level security;
revoke all on public.question_review, public.question_bank_history, public.question_bank_backup_v2 from anon, authenticated;
grant all on public.question_review to authenticated;
grant select on public.question_bank_history to authenticated;
drop policy if exists "admin review" on public.question_review;
create policy "admin review" on public.question_review for all to authenticated using (public.is_mcq_admin()) with check (public.is_mcq_admin());
drop policy if exists "admin history" on public.question_bank_history;
create policy "admin history" on public.question_bank_history for select to authenticated using (public.is_mcq_admin());

insert into public.mcq_subjects(name, grp) values ('বাংলা','বাংলা'),('English','ইংরেজি'),('Nursing Technical','নার্সিং টেকনিক্যাল'),('General Knowledge','সাধারণ জ্ঞান')
  on conflict (name) do nothing;
insert into public.mcq_topics(subject, name) values
('বাংলা','ধ্বনি, বর্ণ ও শব্দ'),
('বাংলা','সন্ধি ও সমাস'),
('বাংলা','পদ, লিঙ্গ, বচন ও পুরুষ'),
('বাংলা','কারক ও বিভক্তি'),
('বাংলা','উপসর্গ, প্রত্যয় ও শব্দ গঠন'),
('বাংলা','ক্রিয়া, কাল ও বাক্য প্রকরণ'),
('বাংলা','বাক্য শুদ্ধি ও বানান'),
('বাংলা','সমার্থক, বিপরীত শব্দ ও পারিভাষিক শব্দ'),
('বাংলা','বাগধারা ও এক কথায় প্রকাশ'),
('বাংলা','প্রবাদ-প্রবচন'),
('বাংলা','প্রাচীন, মধ্যযুগ ও আধুনিক যুগ'),
('বাংলা','কবি, কবিতা ও কাব্যগ্রন্থ'),
('বাংলা','উপন্যাস, ছোটগল্প ও নাটক'),
('বাংলা','সাহিত্যিক পরিচিতি, ছদ্মনাম, উপাধি ও উল্লেখযোগ্য রচনা'),
('বাংলা','সাহিত্য পুরস্কার, পত্র-পত্রিকা ও সাময়িকী'),
('English','Parts of Speech'),
('English','Tense, Right Form of Verbs and Subject-Verb Agreement'),
('English','Voice and Narration'),
('English','Article and Preposition'),
('English','Sentence Structure, Phrase and Clause'),
('English','Transformation and Conditional Sentences'),
('English','Sentence Correction'),
('English','Degree of Comparison'),
('English','Synonyms and Antonyms'),
('English','Idioms, Phrases and Proverbs'),
('English','Literary Ages and Movements'),
('English','Writers, Poets and Playwrights'),
('English','Literary Works, Novels, Poems and Characters'),
('English','Literary Terms and Awards'),
('Nursing Technical','Fundamentals of Nursing and Nursing Procedures'),
('Nursing Technical','Medical-Surgical Nursing'),
('Nursing Technical','Anatomy, Physiology and Pathology'),
('Nursing Technical','Pharmacology'),
('Nursing Technical','Maternal, Obstetric and Reproductive Health Nursing'),
('Nursing Technical','Child Health and Pediatric Nursing'),
('Nursing Technical','Community Health and Public Health Nursing'),
('Nursing Technical','Mental Health and Psychiatric Nursing'),
('Nursing Technical','Emergency, Critical Care and First Aid Nursing'),
('Nursing Technical','Nursing Management, Education, Research, Ethics and Professional Practice'),
('General Knowledge','বাংলাদেশের ইতিহাস, মুক্তিযুদ্ধ ও জাতীয় বিষয়াবলি'),
('General Knowledge','সংবিধান, সরকারব্যবস্থা ও রাজনীতি'),
('General Knowledge','বাংলাদেশের ভূগোল, পরিবেশ ও প্রাকৃতিক সম্পদ'),
('General Knowledge','বাংলাদেশের অর্থনীতি, বাজেট ও উন্নয়ন'),
('General Knowledge','বাংলাদেশের সাম্প্রতিক বিষয়াবলি'),
('General Knowledge','আন্তর্জাতিক ইতিহাস, সভ্যতা ও ভূগোল'),
('General Knowledge','আন্তর্জাতিক সংস্থা ও সংগঠন'),
('General Knowledge','আন্তর্জাতিক রাজনীতি ও কূটনীতি'),
('General Knowledge','দেশ, রাজধানী, মুদ্রা ও গুরুত্বপূর্ণ স্থান'),
('General Knowledge','আন্তর্জাতিক সাম্প্রতিক বিষয়াবলি'),
('General Knowledge','সাধারণ বিজ্ঞান'),
('General Knowledge','তথ্য ও যোগাযোগ প্রযুক্তি (ICT)')
on conflict do nothing;

create temp table _map(s text, t text, ns text, nt text) on commit drop;
insert into _map values
('বাংলা','ধ্বনি ও বর্ণ','বাংলা','ধ্বনি, বর্ণ ও শব্দ'),
('বাংলা','শব্দ ও শব্দের উৎস','বাংলা','ধ্বনি, বর্ণ ও শব্দ'),
('বাংলা','সন্ধি','বাংলা','সন্ধি ও সমাস'),
('বাংলা','সমাস','বাংলা','সন্ধি ও সমাস'),
('বাংলা','পদ প্রকরণ','বাংলা','পদ, লিঙ্গ, বচন ও পুরুষ'),
('বাংলা','লিঙ্গ, বচন ও পদাশ্রিত নির্দেশক','বাংলা','পদ, লিঙ্গ, বচন ও পুরুষ'),
('বাংলা','কারক','বাংলা','কারক ও বিভক্তি'),
('বাংলা','কারক ও বিভক্তি','বাংলা','কারক ও বিভক্তি'),
('বাংলা','ধাতু, প্রকৃতি ও প্রত্যয়','বাংলা','উপসর্গ, প্রত্যয় ও শব্দ গঠন'),
('বাংলা','উপসর্গ ও অনুসর্গ','বাংলা','উপসর্গ, প্রত্যয় ও শব্দ গঠন'),
('বাংলা','ক্রিয়ার কাল','বাংলা','ক্রিয়া, কাল ও বাক্য প্রকরণ'),
('বাংলা','বাক্য, বাচ্য ও উক্তি','বাংলা','ক্রিয়া, কাল ও বাক্য প্রকরণ'),
('বাংলা','যতিচিহ্ন','বাংলা','ক্রিয়া, কাল ও বাক্য প্রকরণ'),
('বাংলা','বানান ও বাক্য শুদ্ধি','বাংলা','বাক্য শুদ্ধি ও বানান'),
('বাংলা','ণ-ত্ব ও ষ-ত্ব বিধান','বাংলা','বাক্য শুদ্ধি ও বানান'),
('বাংলা','সমার্থক ও বিপরীত শব্দ','বাংলা','সমার্থক, বিপরীত শব্দ ও পারিভাষিক শব্দ'),
('বাংলা','পরিভাষা','বাংলা','সমার্থক, বিপরীত শব্দ ও পারিভাষিক শব্দ'),
('বাংলা','বাগ্‌ধারা','বাংলা','বাগধারা ও এক কথায় প্রকাশ'),
('বাংলা','এক কথায় প্রকাশ','বাংলা','বাগধারা ও এক কথায় প্রকাশ'),
('বাংলা','সাহিত্যের যুগ বিভাগ','বাংলা','প্রাচীন, মধ্যযুগ ও আধুনিক যুগ'),
('বাংলা','প্রাচীন ও মধ্যযুগ','বাংলা','প্রাচীন, মধ্যযুগ ও আধুনিক যুগ'),
('বাংলা','গদ্য ও নাটক','বাংলা','উপন্যাস, ছোটগল্প ও নাটক'),
('বাংলা','ছদ্মনাম ও উপাধি','বাংলা','সাহিত্যিক পরিচিতি, ছদ্মনাম, উপাধি ও উল্লেখযোগ্য রচনা'),
('বাংলা','আধুনিক যুগের কবি ও সাহিত্যিক','বাংলা','সাহিত্যিক পরিচিতি, ছদ্মনাম, উপাধি ও উল্লেখযোগ্য রচনা'),
('বাংলা','উক্তি ও চরিত্র','বাংলা','সাহিত্যিক পরিচিতি, ছদ্মনাম, উপাধি ও উল্লেখযোগ্য রচনা'),
('বাংলা','পত্রিকা ও সাময়িকী','বাংলা','সাহিত্য পুরস্কার, পত্র-পত্রিকা ও সাময়িকী'),
('English','Parts of Speech','English','Parts of Speech'),
('English','Number & Gender','English','Parts of Speech'),
('English','Tense & Right Form of Verb','English','Tense, Right Form of Verbs and Subject-Verb Agreement'),
('English','Voice','English','Voice and Narration'),
('English','Narration','English','Voice and Narration'),
('English','Article & Determiner','English','Article and Preposition'),
('English','Preposition','English','Article and Preposition'),
('English','Fill in the Blanks','English','Article and Preposition'),
('English','Linkers','English','Sentence Structure, Phrase and Clause'),
('English','Transformation of Sentences','English','Transformation and Conditional Sentences'),
('English','Sentence Correction','English','Sentence Correction'),
('English','Spelling','English','Sentence Correction'),
('English','Degree','English','Degree of Comparison'),
('English','Synonym & Antonym','English','Synonyms and Antonyms'),
('English','Word Meaning','English','Synonyms and Antonyms'),
('English','One Word Substitution','English','Synonyms and Antonyms'),
('English','Idioms & Phrases','English','Idioms, Phrases and Proverbs'),
('Fundamentals of Nursing','*','Nursing Technical','Fundamentals of Nursing and Nursing Procedures'),
('Medical & Surgical Nursing','*','Nursing Technical','Medical-Surgical Nursing'),
('Anatomy & Physiology','*','Nursing Technical','Anatomy, Physiology and Pathology'),
('Pharmacology','*','Nursing Technical','Pharmacology'),
('Obstetrics & Gynecology Nursing','*','Nursing Technical','Maternal, Obstetric and Reproductive Health Nursing'),
('Pediatric Nursing','*','Nursing Technical','Child Health and Pediatric Nursing'),
('Community Health Nursing','*','Nursing Technical','Community Health and Public Health Nursing'),
('Psychiatric Nursing','*','Nursing Technical','Mental Health and Psychiatric Nursing'),
('Nursing Management','*','Nursing Technical','Nursing Management, Education, Research, Ethics and Professional Practice'),
('Research & Statistics','*','Nursing Technical','Nursing Management, Education, Research, Ethics and Professional Practice'),
('বাংলাদেশ বিষয়াবলি','জাতীয় বিষয়াবলি','General Knowledge','বাংলাদেশের ইতিহাস, মুক্তিযুদ্ধ ও জাতীয় বিষয়াবলি'),
('বাংলাদেশ বিষয়াবলি','ভাষা আন্দোলন ও মুক্তিযুদ্ধ','General Knowledge','বাংলাদেশের ইতিহাস, মুক্তিযুদ্ধ ও জাতীয় বিষয়াবলি'),
('বাংলাদেশ বিষয়াবলি','স্বাধীনতা পরবর্তী ইতিহাস','General Knowledge','বাংলাদেশের ইতিহাস, মুক্তিযুদ্ধ ও জাতীয় বিষয়াবলি'),
('বাংলাদেশ বিষয়াবলি','সংবিধান','General Knowledge','সংবিধান, সরকারব্যবস্থা ও রাজনীতি'),
('বাংলাদেশ বিষয়াবলি','ভূগোল ও ভূ-প্রকৃতি','General Knowledge','বাংলাদেশের ভূগোল, পরিবেশ ও প্রাকৃতিক সম্পদ'),
('বাংলাদেশ বিষয়াবলি','প্রাকৃতিক ও খনিজ সম্পদ','General Knowledge','বাংলাদেশের ভূগোল, পরিবেশ ও প্রাকৃতিক সম্পদ'),
('বাংলাদেশ বিষয়াবলি','জলবায়ু ও পরিবেশ','General Knowledge','বাংলাদেশের ভূগোল, পরিবেশ ও প্রাকৃতিক সম্পদ'),
('বাংলাদেশ বিষয়াবলি','কৃষি, শিল্প ও বাণিজ্য','General Knowledge','বাংলাদেশের অর্থনীতি, বাজেট ও উন্নয়ন'),
('বাংলাদেশ বিষয়াবলি','জনশুমারি ও সমীক্ষা','General Knowledge','বাংলাদেশের অর্থনীতি, বাজেট ও উন্নয়ন'),
('বাংলাদেশ বিষয়াবলি','সাম্প্রতিক বাংলাদেশ','General Knowledge','বাংলাদেশের সাম্প্রতিক বিষয়াবলি'),
('আন্তর্জাতিক বিষয়াবলি','জাতিসংঘ ও অঙ্গসংস্থা','General Knowledge','আন্তর্জাতিক সংস্থা ও সংগঠন'),
('আন্তর্জাতিক বিষয়াবলি','আন্তর্জাতিক আর্থিক প্রতিষ্ঠান','General Knowledge','আন্তর্জাতিক সংস্থা ও সংগঠন'),
('আন্তর্জাতিক বিষয়াবলি','আঞ্চলিক ও আন্তর্জাতিক সংস্থা','General Knowledge','আন্তর্জাতিক সংস্থা ও সংগঠন'),
('আন্তর্জাতিক বিষয়াবলি','পররাষ্ট্রনীতি ও আন্তর্জাতিক সম্পর্ক','General Knowledge','আন্তর্জাতিক রাজনীতি ও কূটনীতি'),
('আন্তর্জাতিক বিষয়াবলি','সম্মেলন ও পুরস্কার','General Knowledge','আন্তর্জাতিক রাজনীতি ও কূটনীতি'),
('আন্তর্জাতিক বিষয়াবলি','বিখ্যাত ব্যক্তি ও স্থান','General Knowledge','দেশ, রাজধানী, মুদ্রা ও গুরুত্বপূর্ণ স্থান'),
('আন্তর্জাতিক বিষয়াবলি','সাম্প্রতিক আন্তর্জাতিক','General Knowledge','আন্তর্জাতিক সাম্প্রতিক বিষয়াবলি'),
('সাধারণ বিজ্ঞান ও ICT','স্বাস্থ্য, রোগ ও মানবদেহ','General Knowledge','সাধারণ বিজ্ঞান'),
('সাধারণ বিজ্ঞান ও ICT','দৈনন্দিন বিজ্ঞান','General Knowledge','সাধারণ বিজ্ঞান'),
('সাধারণ বিজ্ঞান ও ICT','খাদ্য, পুষ্টি ও ভিটামিন','General Knowledge','সাধারণ বিজ্ঞান'),
('সাধারণ বিজ্ঞান ও ICT','কম্পিউটার ও তথ্য প্রযুক্তি','General Knowledge','তথ্য ও যোগাযোগ প্রযুক্তি (ICT)');
-- পুরনো টপিকের নাম সাবটপিক হিসেবে থাকে; অচেনা টপিক অপরিবর্তিত থাকে
update public.question_bank b set subject = m.ns, topic = m.nt, subtopic = coalesce(b.subtopic, nullif(btrim(b.topic),''))
  from _map m where b.subject = m.s and (m.t = '*' or b.topic = m.t) and b.topic is distinct from m.nt;

delete from public.mcq_topics x using _map m where x.subject = m.s and (m.t = '*' or x.name = m.t) and x.name <> m.nt
  and not exists (select 1 from public.question_bank b where b.subject = x.subject and b.topic = x.name);
delete from public.mcq_subjects s where s.name in (select s from _map) and s.name not in ('বাংলা','English')
  and not exists (select 1 from public.question_bank b where b.subject = s.name);

create or replace function public._mcq_history() returns trigger language plpgsql security definer set search_path = public, pg_temp as $$
begin
  insert into question_bank_history(question_id, action, old_row) values (old.id, tg_op, to_jsonb(old));
  return null;
end $$;
drop trigger if exists question_bank_history_t on public.question_bank;
create trigger question_bank_history_t after update or delete on public.question_bank for each row execute function public._mcq_history();
commit;

-- যাচাই: যেগুলো নতুন কাঠামোতে যায়নি (অ্যাডমিন থেকে ঠিক করুন)
select subject, topic, count(*) from public.question_bank b
 where not exists (select 1 from public.mcq_topics t where t.subject = b.subject and t.name = b.topic and b.subject in ('বাংলা','English','Nursing Technical','General Knowledge'))
 group by 1,2 order by 1,2;
