-- ============================================================
-- BDNURSINGJOBS: পরীক্ষার লিংক শেয়ার প্রিভিউ (Facebook / WhatsApp / Messenger)
-- Supabase SQL Editor-এ একবার চালান (mcq_exams.sql, mcq_upgrade.sql ও seo_update.sql-এর পরে)।
-- আবার চালালেও ক্ষতি নেই; কোনো তথ্য মুছে না।
--
-- যা হয়:
--   * exams টেবিলে course_name (কোর্সের নাম) কলাম যোগ হয় (এবং SEO কলামগুলো না থাকলে যোগ হয়)
--   * list_published_exams এখন course_name-ও দেয়
--   * get_exam_share_meta(id): শেয়ার প্রিভিউর জন্য প্রকাশিত পরীক্ষার প্রকৃত তথ্য (নাম, বিষয়, কোর্স, সময়, মোট প্রশ্ন) দেয়।
--     এতে সঠিক উত্তর বা পরীক্ষার্থীর কোনো তথ্য থাকে না।
-- ============================================================

alter table public.exams add column if not exists course_name text;
alter table public.exams add column if not exists seo_title text;
alter table public.exams add column if not exists seo_description text;
alter table public.exams add column if not exists share_image_url text;
alter table public.exams add column if not exists canonical_url text;

create or replace function public.list_published_exams()
returns jsonb language sql stable security definer set search_path = public, pg_temp as $$
  select coalesce(jsonb_agg(jsonb_build_object(
    'id', e.id, 'title', e.title, 'subject', e.subject, 'topic', e.topic, 'exam_type', e.exam_type,
    'course_name', e.course_name,
    'description', e.description,
    'duration_minutes', e.duration_minutes, 'negative_marking', e.negative_marking,
    'pass_marks', e.pass_marks, 'starts_at', e.starts_at, 'ends_at', e.ends_at,
    'access', e.access, 'price', e.price,
    'question_count', q.cnt, 'total_marks', q.tm) order by e.created_at desc), '[]'::jsonb)
  from public.exams e
  cross join lateral (select count(*) as cnt, coalesce(sum(marks), 0) as tm from public.exam_questions where exam_id = e.id) q
  where e.is_published and q.cnt > 0 and (e.ends_at is null or e.ends_at > now())
$$;

-- শেয়ার প্রিভিউর জন্য: প্রকাশিত পরীক্ষা (সময়সীমা পেরোলেও লিংকের প্রিভিউ কাজ করবে)
create or replace function public.get_exam_share_meta(p_id bigint)
returns jsonb language sql stable security definer set search_path = public, pg_temp as $$
  select jsonb_build_object(
    'id', e.id, 'title', e.title, 'subject', e.subject, 'topic', e.topic,
    'course_name', e.course_name,
    'duration_minutes', e.duration_minutes,
    'question_count', q.cnt,
    'seo_title', e.seo_title, 'seo_description', e.seo_description,
    'share_image_url', e.share_image_url, 'canonical_url', e.canonical_url,
    'created_at', e.created_at)
  from public.exams e
  cross join lateral (select count(*) as cnt from public.exam_questions where exam_id = e.id) q
  where e.id = p_id and e.is_published
$$;

revoke all on function public.get_exam_share_meta(bigint) from public;
grant execute on function public.get_exam_share_meta(bigint) to anon, authenticated;
revoke all on function public.list_published_exams() from public;
grant execute on function public.list_published_exams() to anon, authenticated;
