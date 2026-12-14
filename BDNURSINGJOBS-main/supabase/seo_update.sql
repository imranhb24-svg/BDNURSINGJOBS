-- SEO ও শেয়ার প্রিভিউ: প্রতিটি কনটেন্টের আলাদা SEO টাইটেল, ডিসক্রিপশন ও শেয়ার ছবি
-- Supabase SQL Editor-এ একবার চালান (আবার চালালেও ক্ষতি নেই; কোনো তথ্য মুছে না)।
do $$
declare t text;
begin
  foreach t in array array['jobs','results','news','articles','courses','cv_services','notices','exams'] loop
    if to_regclass('public.' || t) is not null then
      execute format('alter table public.%I add column if not exists seo_title text', t);
      execute format('alter table public.%I add column if not exists seo_description text', t);
      execute format('alter table public.%I add column if not exists share_image_url text', t);
      execute format('alter table public.%I add column if not exists canonical_url text', t);
    end if;
  end loop;
end $$;
