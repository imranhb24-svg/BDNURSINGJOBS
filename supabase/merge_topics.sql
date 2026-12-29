-- একই ধরনের টপিক একসাথে করা। Supabase SQL Editor-এ একবার চালান। কোনো প্রশ্ন মুছবে না।
begin;
insert into public.mcq_topics(subject, name) values ('বাংলা','সমার্থক ও বিপরীত শব্দ') on conflict do nothing;
update public.question_bank set topic = 'সমার্থক ও বিপরীত শব্দ' where subject = 'বাংলা' and btrim(topic) in ('সমার্থক শব্দ','বিপরীত শব্দ');
delete from public.mcq_topics where subject = 'বাংলা' and name in ('সমার্থক শব্দ','বিপরীত শব্দ');
insert into public.mcq_topics(subject, name) values ('English','Synonym & Antonym') on conflict do nothing;
update public.question_bank set topic = 'Synonym & Antonym' where subject = 'English' and btrim(topic) in ('Synonym','Antonym');
delete from public.mcq_topics where subject = 'English' and name in ('Synonym','Antonym');
insert into public.mcq_topics(subject, name) values ('English','Number & Gender') on conflict do nothing;
update public.question_bank set topic = 'Number & Gender' where subject = 'English' and btrim(topic) in ('Number','Gender');
delete from public.mcq_topics where subject = 'English' and name in ('Number','Gender');
insert into public.mcq_topics(subject, name) values ('English','Article & Determiner') on conflict do nothing;
update public.question_bank set topic = 'Article & Determiner' where subject = 'English' and btrim(topic) in ('Article','Determiner');
delete from public.mcq_topics where subject = 'English' and name in ('Article','Determiner');
insert into public.mcq_topics(subject, name) values ('English','Tense & Right Form of Verb') on conflict do nothing;
update public.question_bank set topic = 'Tense & Right Form of Verb' where subject = 'English' and btrim(topic) in ('Tense','Right Form of Verb');
delete from public.mcq_topics where subject = 'English' and name in ('Tense','Right Form of Verb');
commit;
