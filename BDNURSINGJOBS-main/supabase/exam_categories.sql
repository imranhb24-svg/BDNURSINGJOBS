-- পরীক্ষার প্রস্তুতি (Exam Preparation): exam_type-এ নতুন ধরন যোগ। একাধিকবার চালালেও নিরাপদ; পুরনো ডাটা অক্ষত।
-- ধরন: nursing_mcq, medical_mcq, govt_job, previous_year, model, subject, nursing_admission (+ আগের topic)
alter table public.exams drop constraint if exists exams_exam_type_check;
alter table public.exams add constraint exams_exam_type_check
  check (exam_type in ('nursing_mcq','medical_mcq','govt_job','previous_year','model','subject','nursing_admission','topic'));
