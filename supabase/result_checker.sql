-- রেজাল্ট চেকার। Supabase > SQL Editor-এ পুরোটা একবার চালান (আগে mcq_upgrade.sql চালানো থাকতে হবে)। আবার চালানো নিরাপদ।
begin;
create table if not exists public.rc_categories(
  id bigint generated always as identity primary key, name text not null unique, icon text not null default 'other', sort int not null default 100, is_active boolean not null default true);
create table if not exists public.rc_exams(
  id bigint generated always as identity primary key, category_id bigint not null references public.rc_categories(id),
  name text not null, stage text not null default '', published_on date not null default current_date,
  status text not null default 'draft' check (status in ('draft','published','archived')),
  pdf_path text, proc_status text not null default 'none' check (proc_status in ('none','processing','done','failed')),
  proc_note text not null default '', roll_count int not null default 0, created_at timestamptz not null default now());
create table if not exists public.rc_rolls(exam_id bigint not null references public.rc_exams(id) on delete cascade, roll text not null, primary key (exam_id, roll));
create table if not exists public.rc_hits(ip text not null, at timestamptz not null default now());
create index if not exists rc_hits_i on public.rc_hits(ip, at);
insert into public.rc_categories(name, icon, sort) select * from (values
  ('সরকারি চাকরির ফলাফল','gov',1),('নার্সিং ভর্তি পরীক্ষার ফলাফল','nursing',2),('বেসরকারি চাকরির ফলাফল','private',3),('অন্যান্য পরীক্ষার ফলাফল','other',4)) v
  where not exists (select 1 from public.rc_categories);

alter table public.rc_categories enable row level security;
alter table public.rc_exams enable row level security;
alter table public.rc_rolls enable row level security;
alter table public.rc_hits enable row level security;
revoke all on public.rc_categories, public.rc_exams, public.rc_rolls, public.rc_hits from anon;
grant select, insert, update, delete on public.rc_categories, public.rc_exams, public.rc_rolls to authenticated;
drop policy if exists rc_cat_admin on public.rc_categories;
create policy rc_cat_admin on public.rc_categories for all to authenticated using (public.is_mcq_admin()) with check (public.is_mcq_admin());
drop policy if exists rc_exam_admin on public.rc_exams;
create policy rc_exam_admin on public.rc_exams for all to authenticated using (public.is_mcq_admin()) with check (public.is_mcq_admin());
drop policy if exists rc_roll_admin on public.rc_rolls;
create policy rc_roll_admin on public.rc_rolls for all to authenticated using (public.is_mcq_admin()) with check (public.is_mcq_admin());

-- প্রসেসিং সফল না হলে প্রকাশ করা যাবে না
create or replace function public.rc_guard() returns trigger language plpgsql as $$
begin
  if new.status = 'published' and (new.proc_status <> 'done' or new.roll_count < 1) then raise exception 'not_processed'; end if;
  return new;
end $$;
drop trigger if exists rc_guard on public.rc_exams;
create trigger rc_guard before insert or update on public.rc_exams for each row execute function public.rc_guard();

-- রোল একবারে বদলায়: হয় পুরোটা সেভ হবে, নয়তো কিছুই না
create or replace function public.rc_save_rolls(p_exam bigint, p_rolls text[], p_path text, p_note text) returns int
language plpgsql security definer set search_path = public, pg_temp as $$
declare n int;
begin
  if not public.is_mcq_admin() then raise exception 'forbidden'; end if;
  delete from public.rc_rolls where exam_id = p_exam;
  insert into public.rc_rolls select distinct p_exam, x from unnest(p_rolls) x where x ~ '^[0-9]{1,20}$';
  get diagnostics n = row_count;
  update public.rc_exams set status = 'draft', pdf_path = p_path, roll_count = n, proc_note = left(coalesce(p_note,''), 1000),
    proc_status = case when n > 0 then 'done' else 'failed' end where id = p_exam;
  return n;
end $$;

create or replace function public.rc_public_list() returns jsonb
language sql stable security definer set search_path = public, pg_temp as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', c.id, 'name', c.name, 'icon', c.icon, 'exams',
    coalesce((select jsonb_agg(jsonb_build_object('id', e.id, 'name', e.name, 'stage', e.stage, 'date', e.published_on) order by e.published_on desc, e.id desc)
      from public.rc_exams e where e.category_id = c.id and e.status = 'published'), '[]'::jsonb)) order by c.sort, c.id), '[]'::jsonb)
  from public.rc_categories c where c.is_active
$$;

-- শুধু সার্ভার (service_role) ডাকতে পারে
create or replace function public.rc_verify(p_exam bigint, p_roll text, p_ip text) returns jsonb
language plpgsql security definer set search_path = public, pg_temp as $$
declare e public.rc_exams; v_ip text := md5(coalesce(p_ip,''));
begin
  delete from public.rc_hits where at < now() - interval '1 day';
  if (select count(*) from public.rc_hits where ip = v_ip and at > now() - interval '10 minutes') >= 30 then return jsonb_build_object('status','limited'); end if;
  insert into public.rc_hits(ip) values (v_ip);
  select x.* into e from public.rc_exams x join public.rc_categories c on c.id = x.category_id and c.is_active where x.id = p_exam and x.status = 'published';
  if not found or e.proc_status <> 'done' or coalesce(p_roll,'') !~ '^[0-9]{1,20}$' then return jsonb_build_object('status','failed'); end if;
  return jsonb_build_object('status', case when exists (select 1 from public.rc_rolls where exam_id = e.id and roll = p_roll) then 'qualified' else 'not_qualified' end,
    'exam', e.name, 'stage', e.stage, 'roll', p_roll);
end $$;
revoke all on function public.rc_save_rolls(bigint,text[],text,text), public.rc_public_list(), public.rc_verify(bigint,text,text) from public, anon, authenticated;
grant execute on function public.rc_public_list() to anon, authenticated;
grant execute on function public.rc_save_rolls(bigint,text[],text,text) to authenticated;
grant execute on function public.rc_verify(bigint,text,text) to service_role;

-- PDF থাকবে প্রাইভেট বাকেটে
insert into storage.buckets(id, name, public) values ('result-pdfs','result-pdfs',false) on conflict (id) do update set public = false;
drop policy if exists rc_pdf_admin on storage.objects;
create policy rc_pdf_admin on storage.objects for all to authenticated
  using (bucket_id = 'result-pdfs' and public.is_mcq_admin()) with check (bucket_id = 'result-pdfs' and public.is_mcq_admin());
commit;
