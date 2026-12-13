-- ============================================================
-- BDNURSINGJOBS বিজ্ঞাপন ম্যানেজমেন্ট সিস্টেম
-- Supabase SQL Editor-এ একবার চালান (আবার চালালেও ক্ষতি নেই; কোনো পুরোনো তথ্য মুছে না)।
-- নিরাপত্তা: সব টেবিলে RLS চালু। শুধু লগইন করা অ্যাডমিন (authenticated) লিখতে/পড়তে পারে।
-- সাধারণ ভিজিটর শুধু get_ad_zone() ও track_ad_event() ফাংশন চালাতে পারে।
-- ⚠ Supabase → Authentication → Providers → Email-এ "Allow new users to sign up" বন্ধ রাখুন,
--   নইলে যে কেউ অ্যাকাউন্ট খুলে 'authenticated' হয়ে যাবে।
-- ============================================================

-- ১. বিজ্ঞাপনদাতা
create table if not exists public.advertisers (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 120),
  contact_name text, phone text, email text, website text, notes text,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- ২. ক্যাম্পেইন (শিডিউল)
create table if not exists public.ad_campaigns (
  id uuid primary key default gen_random_uuid(),
  advertiser_id uuid references public.advertisers(id) on delete restrict,
  name text not null check (char_length(name) between 1 and 120),
  start_at timestamptz, end_at timestamptz,
  budget_note text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  constraint ad_campaign_dates check (start_at is null or end_at is null or end_at > start_at)
);

-- ৩. বিজ্ঞাপন
create table if not exists public.ads (
  id uuid primary key default gen_random_uuid(),
  advertiser_id uuid references public.advertisers(id) on delete restrict,
  campaign_id uuid references public.ad_campaigns(id) on delete set null,
  title text not null check (char_length(title) between 1 and 160),
  placement text not null check (placement ~ '^[a-z_]{2,40}$'),
  link_url text not null check (link_url ~* '^https?://'),
  open_new_tab boolean not null default true,
  alt_text text,
  rotation_seconds int not null default 6 check (rotation_seconds between 3 and 60),
  is_active boolean not null default true,
  start_at timestamptz, end_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint ad_dates check (start_at is null or end_at is null or end_at > start_at)
);
create index if not exists ads_position_idx on public.ads(placement) where is_active;

-- ৪. ব্যানার ছবি (একটি বিজ্ঞাপনে একাধিক ছবি = স্বয়ংক্রিয় রোটেশন)
create table if not exists public.ad_images (
  id uuid primary key default gen_random_uuid(),
  ad_id uuid not null references public.ads(id) on delete cascade,
  image_url text not null check (image_url ~* '^https://'),
  mobile_url text check (mobile_url is null or mobile_url ~* '^https://'),
  storage_path text, mobile_path text,
  width int, height int,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists ad_images_ad_idx on public.ad_images(ad_id, sort_order);

-- ৫. দৈনিক পরিসংখ্যান (ইমপ্রেশন/ক্লিক)
create table if not exists public.ad_daily_stats (
  ad_id uuid not null references public.ads(id) on delete cascade,
  image_id uuid not null,
  day date not null,
  impressions int not null default 0,
  clicks int not null default 0,
  primary key (ad_id, image_id, day)
);
create index if not exists ad_stats_day_idx on public.ad_daily_stats(day);

-- ৬. Google AdSense সেটিং (আলাদা; এখানে কোনো গোপন কী রাখা হয় না — publisher ID পাবলিক তথ্য)
create table if not exists public.ad_settings (
  id int primary key default 1 check (id = 1),
  adsense_enabled boolean not null default false,
  adsense_client text check (adsense_client is null or adsense_client ~ '^ca-pub-[0-9]{10,20}$'),
  adsense_slots jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
insert into public.ad_settings (id) values (1) on conflict (id) do nothing;

-- ৭. RLS
alter table public.advertisers enable row level security;
alter table public.ad_campaigns enable row level security;
alter table public.ads enable row level security;
alter table public.ad_images enable row level security;
alter table public.ad_daily_stats enable row level security;
alter table public.ad_settings enable row level security;

revoke all on public.advertisers, public.ad_campaigns, public.ads, public.ad_images, public.ad_daily_stats, public.ad_settings from anon;

drop policy if exists "advertisers admin all" on public.advertisers;
create policy "advertisers admin all" on public.advertisers for all to authenticated using (true) with check (true);
drop policy if exists "ad_campaigns admin all" on public.ad_campaigns;
create policy "ad_campaigns admin all" on public.ad_campaigns for all to authenticated using (true) with check (true);
drop policy if exists "ads admin all" on public.ads;
create policy "ads admin all" on public.ads for all to authenticated using (true) with check (true);
drop policy if exists "ad_images admin all" on public.ad_images;
create policy "ad_images admin all" on public.ad_images for all to authenticated using (true) with check (true);
drop policy if exists "ad_stats admin read" on public.ad_daily_stats;
create policy "ad_stats admin read" on public.ad_daily_stats for select to authenticated using (true);
drop policy if exists "ad_settings admin all" on public.ad_settings;
create policy "ad_settings admin all" on public.ad_settings for all to authenticated using (true) with check (true);

-- ৮. পাবলিক ফাংশন: কোনো পজিশনের সক্রিয় বিজ্ঞাপন + AdSense কনফিগ
create or replace function public.get_ad_zone(p_position text)
returns jsonb language plpgsql stable security definer set search_path = public, pg_temp as $$
declare v_ads jsonb; v_set public.ad_settings; v_sense jsonb := null; v_slot text;
begin
  if p_position is null or p_position !~ '^[a-z_]{2,40}$' then
    return jsonb_build_object('ads', '[]'::jsonb, 'adsense', null);
  end if;

  select coalesce(jsonb_agg(t.x), '[]'::jsonb) into v_ads from (
    select jsonb_build_object(
      'id', a.id, 'link', a.link_url, 'new_tab', a.open_new_tab,
      'alt', coalesce(nullif(a.alt_text, ''), a.title), 'secs', a.rotation_seconds,
      'images', (select coalesce(jsonb_agg(jsonb_build_object('id', i.id, 'url', i.image_url, 'murl', i.mobile_url, 'w', i.width, 'h', i.height) order by i.sort_order, i.created_at), '[]'::jsonb)
                 from public.ad_images i where i.ad_id = a.id)
    ) as x
    from public.ads a
    left join public.ad_campaigns c on c.id = a.campaign_id
    left join public.advertisers v on v.id = a.advertiser_id
    where a.placement = p_position and a.is_active
      and (a.start_at is null or a.start_at <= now()) and (a.end_at is null or a.end_at > now())
      and (c.id is null or (c.is_active and (c.start_at is null or c.start_at <= now()) and (c.end_at is null or c.end_at > now())))
      and (v.id is null or v.is_active)
      and exists (select 1 from public.ad_images i where i.ad_id = a.id)
  ) t;

  select * into v_set from public.ad_settings where id = 1;
  v_slot := v_set.adsense_slots ->> p_position;
  if v_set.adsense_enabled and v_set.adsense_client is not null and v_slot ~ '^[0-9]{6,20}$' then
    v_sense := jsonb_build_object('client', v_set.adsense_client, 'slot', v_slot);
  end if;
  return jsonb_build_object('ads', v_ads, 'adsense', v_sense);
end $$;

-- ৯. পাবলিক ফাংশন: ইমপ্রেশন/ক্লিক গণনা (শুধু সক্রিয় বিজ্ঞাপনের জন্য)
create or replace function public.track_ad_event(p_ad uuid, p_image uuid, p_event text)
returns void language plpgsql security definer set search_path = public, pg_temp as $$
begin
  if p_ad is null or p_event not in ('impression', 'click') then return; end if;
  if not exists (select 1 from public.ads a where a.id = p_ad and a.is_active) then return; end if;
  insert into public.ad_daily_stats (ad_id, image_id, day, impressions, clicks)
  values (p_ad, coalesce(p_image, '00000000-0000-0000-0000-000000000000'::uuid),
          (now() at time zone 'Asia/Dhaka')::date,
          case when p_event = 'impression' then 1 else 0 end,
          case when p_event = 'click' then 1 else 0 end)
  on conflict (ad_id, image_id, day) do update
    set impressions = public.ad_daily_stats.impressions + excluded.impressions,
        clicks = public.ad_daily_stats.clicks + excluded.clicks;
end $$;

revoke all on function public.get_ad_zone(text) from public;
revoke all on function public.track_ad_event(uuid, uuid, text) from public;
grant execute on function public.get_ad_zone(text) to anon, authenticated;
grant execute on function public.track_ad_event(uuid, uuid, text) to anon, authenticated;

-- ১০. ব্যানার ছবির বাকেট (পাবলিক রিড; শুধু অ্যাডমিন আপলোড/মুছা; ২ MB, শুধু ছবি)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('ad-banners', 'ad-banners', true, 2097152, array['image/jpeg','image/png','image/webp','image/gif'])
on conflict (id) do update set public = true, file_size_limit = 2097152,
  allowed_mime_types = array['image/jpeg','image/png','image/webp','image/gif'];

drop policy if exists "ad banners public read" on storage.objects;
create policy "ad banners public read" on storage.objects for select to public using (bucket_id = 'ad-banners');
drop policy if exists "ad banners admin insert" on storage.objects;
create policy "ad banners admin insert" on storage.objects for insert to authenticated with check (bucket_id = 'ad-banners');
drop policy if exists "ad banners admin update" on storage.objects;
create policy "ad banners admin update" on storage.objects for update to authenticated using (bucket_id = 'ad-banners') with check (bucket_id = 'ad-banners');
drop policy if exists "ad banners admin delete" on storage.objects;
create policy "ad banners admin delete" on storage.objects for delete to authenticated using (bucket_id = 'ad-banners');
