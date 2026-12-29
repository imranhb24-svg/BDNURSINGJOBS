-- টপিক পরিষ্কার: শুধু নির্ধারিত মূল টপিক থাকবে, পুরনো ছোট টপিক হবে সাবটপিক।
-- আগে Supabase ব্যাকআপ নিন, তারপর question_bank_v2.sql, তারপর এই ফাইল। কোনো প্রশ্ন মোছে না।
begin;
create temp table _ok(s text, t text) on commit drop;
insert into _ok values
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
('General Knowledge','তথ্য ও যোগাযোগ প্রযুক্তি (ICT)');

create temp table _map(s text, t text, ns text, nt text) on commit drop;
insert into _map values
('বাংলা','সমোচ্চারিত শব্দ','বাংলা','বাক্য শুদ্ধি ও বানান'),
('বাংলাদেশ বিষয়াবলি','গুরুত্বপূর্ণ ব্যক্তিত্ব','General Knowledge','বাংলাদেশের ইতিহাস, মুক্তিযুদ্ধ ও জাতীয় বিষয়াবলি');
update public.question_bank b set subject = m.ns, topic = m.nt, subtopic = coalesce(b.subtopic, b.topic)
  from _map m where b.subject = m.s and b.topic = m.t;

-- পুরনো টপিকের নাম তালিকা থেকে সরানো (প্রশ্ন অক্ষত থাকে)
delete from public.mcq_topics x where x.subject in (select s from _ok)
  and not exists (select 1 from _ok o where o.s = x.subject and o.t = x.name);
insert into public.mcq_topics(subject, name) select s, t from _ok on conflict do nothing;

-- প্রশ্নহীন পুরনো বিষয় সরানো
delete from public.mcq_subjects m where m.name in ('বাংলাদেশ বিষয়াবলি','আন্তর্জাতিক বিষয়াবলি','সাধারণ বিজ্ঞান ও ICT')
  and not exists (select 1 from public.question_bank b where b.subject = m.name);
delete from public.mcq_topics x where not exists (select 1 from public.mcq_subjects s where s.name = x.subject);
commit;

-- যেসব প্রশ্ন এখনো নির্ধারিত টপিকে নেই: অ্যাডমিন থেকে টপিক ঠিক করুন
select b.id, b.subject, b.topic, b.question from public.question_bank b
 where (b.subject, coalesce(b.topic,'')) not in (values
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
('General Knowledge','তথ্য ও যোগাযোগ প্রযুক্তি (ICT)'))
 order by b.subject, b.topic, b.id;
