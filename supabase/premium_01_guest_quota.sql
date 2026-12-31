-- ধাপ ১ (ক): কোড আপলোডের আগে চালান। সাইটের আচরণ বদলায় না, কোনো ডাটা মোছে না।
begin;
create table if not exists public.guest_exam_usage (
  attempt_id uuid primary key,
  guest_id uuid not null,
  ip_hash text,
  usage_date date not null default (now() at time zone 'Asia/Dhaka')::date,
  question_count int not null,
  created_at timestamptz not null default now()
);
create index if not exists guest_usage_guest_idx on public.guest_exam_usage (guest_id, usage_date);
create index if not exists guest_usage_ip_idx on public.guest_exam_usage (ip_hash, usage_date);
create table if not exists public.guest_limits (
  id int primary key check (id = 1),
  enabled boolean not null default false,
  daily_exams int not null default 2,
  max_questions int not null default 20,
  ip_daily_exams int not null default 40
);
insert into public.guest_limits (id) values (1) on conflict do nothing;
alter table public.guest_exam_usage enable row level security;
alter table public.guest_limits enable row level security;
revoke all on public.guest_exam_usage, public.guest_limits from anon, authenticated;

create or replace function public.guest_start_exam(p_guest uuid, p_ip text, p_fn text, a jsonb)
returns jsonb language plpgsql security definer set search_path = public, pg_temp as $$
declare r jsonb; l public.guest_limits; v_id uuid; v_n int; v_paid boolean := false;
  v_ip text := encode(sha256(convert_to(coalesce(p_ip,''), 'UTF8')), 'hex');
  v_day date := (now() at time zone 'Asia/Dhaka')::date;
begin
  perform pg_advisory_xact_lock(hashtext(p_guest::text));
  case p_fn
    when 'start_mcq_exam' then r := public.start_mcq_exam((a->>'p_exam_id')::bigint, a->>'p_name', a->>'p_mobile', a->>'p_email');
    when 'start_paid_mcq_exam' then
      r := public.start_paid_mcq_exam((a->>'p_exam_id')::bigint, a->>'p_name', a->>'p_mobile', a->>'p_email', a->>'p_trx');
      select access = 'paid' into v_paid from public.exams where id = (a->>'p_exam_id')::bigint;
    when 'start_model_test' then r := public.start_model_test(a->'p_parts', a->>'p_name', a->>'p_mobile', a->>'p_email');
    when 'start_model_test_v2' then r := public.start_model_test_v2(a->'p_parts', a->>'p_name', a->>'p_mobile', a->>'p_email');
    when 'start_bank_exam' then r := public.start_bank_exam(a->>'p_subject', (a->>'p_count')::int, a->>'p_name', a->>'p_mobile', a->>'p_email', a->>'p_topic', a->>'p_group');
    when 'start_shared_exam' then r := public.start_shared_exam(a->>'p_code', a->>'p_name', a->>'p_mobile', a->>'p_email');
    when 'retake_mcq_exam' then r := public.retake_mcq_exam((a->>'p_attempt')::uuid, (a->>'p_token')::uuid);
    else raise exception 'forbidden';
  end case;
  v_id := (r->>'attempt_id')::uuid;
  -- চলমান পরীক্ষায় ফিরলে নতুন করে গোনা হয় না
  if v_paid or exists (select 1 from public.guest_exam_usage where attempt_id = v_id and guest_id = p_guest) then return r; end if;
  select * into l from public.guest_limits where id = 1;
  v_n := jsonb_array_length(r->'questions');
  -- সীমা পেরোলে exception পুরো লেনদেন বাতিল করে (বানানো পরীক্ষাও থাকে না)
  if l.enabled then
    if v_n > l.max_questions then raise exception 'free_questions'; end if;
    if (select count(*) from public.guest_exam_usage where guest_id = p_guest and usage_date = v_day) >= l.daily_exams
       or (select count(*) from public.guest_exam_usage where ip_hash = v_ip and usage_date = v_day) >= l.ip_daily_exams
    then raise exception 'daily_limit'; end if;
  end if;
  insert into public.guest_exam_usage (attempt_id, guest_id, ip_hash, question_count)
  values (v_id, p_guest, v_ip, v_n) on conflict do nothing;
  return r;
end $$;
revoke all on function public.guest_start_exam(uuid,text,text,jsonb) from public, anon, authenticated;
grant execute on function public.guest_start_exam(uuid,text,text,jsonb) to service_role;
commit;
