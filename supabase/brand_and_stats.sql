-- অ্যাডমিনে আগে সেভ করা ব্র্যান্ড নাম ঠিক করা
update public.site_settings set value = jsonb_set(value, '{name}', '"BDNursingJobs"') where key = 'general' and value ? 'name';
update public.site_settings set value = value || '{"site_name":"BDNursingJobs","title_suffix":"BDNursingJobs"}' where key = 'seo';
update public.site_settings set value = jsonb_set(value, '{highlight}', to_jsonb(regexp_replace(value->>'highlight', 'bd ?nursing ?jobs', 'BDNursingJobs', 'gi'))) where key = 'hero' and value ? 'highlight';
update public.site_settings set value = jsonb_set(value, '{copyright}', to_jsonb(regexp_replace(value->>'copyright', 'bd ?nursing ?jobs', 'BDNursingJobs', 'gi'))) where key = 'footer' and value ? 'copyright';

-- পরীক্ষায় অংশগ্রহণ = সংরক্ষিত মোট attempt
create or replace function public.count_exam_takers() returns bigint
language sql stable security definer set search_path = public as $$
  select count(*) from public.exam_attempts;
$$;
grant execute on function public.count_exam_takers() to anon, authenticated;
