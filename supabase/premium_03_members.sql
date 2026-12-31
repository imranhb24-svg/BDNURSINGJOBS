-- premium_01-এর পরে চালান। কোনো ডাটা মোছে না।
begin;
create extension if not exists pgcrypto with schema extensions;
create table if not exists public.members (id uuid primary key default gen_random_uuid(), name text not null, mobile text not null unique,
  pass_hash text not null, premium_since timestamptz, premium_until timestamptz, created_at timestamptz not null default now());
create table if not exists public.member_sessions (token_hash text primary key, member_id uuid not null references public.members on delete cascade,
  expires_at timestamptz not null default now() + interval '30 days');
create table if not exists public.member_payments (id bigint generated always as identity primary key, member_id uuid not null references public.members,
  method text not null check (method in ('bkash','nagad')), sender text not null, trx_id text not null unique, amount int not null,
  status text not null default 'pending' check (status in ('pending','approved','rejected')), reason text,
  created_at timestamptz not null default now(), decided_at timestamptz, decided_by uuid);
create table if not exists public.member_audit (id bigint generated always as identity primary key, admin_id uuid, action text, data jsonb, at timestamptz default now());
create table if not exists public.member_tries (key text not null, at timestamptz not null default now());
alter table public.guest_exam_usage add column if not exists member_id uuid references public.members;
alter table public.guest_limits add column if not exists price int not null default 20, add column if not exists days int not null default 7;
alter table public.members enable row level security; alter table public.member_sessions enable row level security;
alter table public.member_payments enable row level security; alter table public.member_audit enable row level security;
alter table public.member_tries enable row level security;
revoke all on public.members, public.member_sessions, public.member_payments, public.member_audit, public.member_tries from anon, authenticated;

create or replace function public._member(p text) returns public.members language sql stable security definer set search_path = public, pg_temp as $$
  select m.* from public.member_sessions s join public.members m on m.id = s.member_id
  where s.token_hash = encode(sha256(convert_to(coalesce(p,''),'UTF8')),'hex') and s.expires_at > now() $$;

create or replace function public.member_api(p_action text, p_token text, p_guest uuid, p_ip text, a jsonb)
returns jsonb language plpgsql security definer set search_path = public, extensions, pg_temp as $$
declare m public.members; l public.guest_limits; v_mob text := public._mcq_norm_mobile(a->>'mobile'); v_pw text := coalesce(a->>'password','');
  v_hash text := encode(sha256(convert_to(coalesce(p_token,''),'UTF8')),'hex'); v_key text; v_trx text := upper(btrim(coalesce(a->>'trx','')));
begin
  select * into l from public.guest_limits where id = 1;
  if p_action in ('register','login') then
    v_key := p_action || ':' || case when p_action = 'login' then coalesce(v_mob,'') else coalesce(p_ip,'') end;
    if (select count(*) from public.member_tries where key = v_key and at > now() - interval '15 minutes') >= 8 then return '{"error":"too_many"}'; end if;
    insert into public.member_tries(key) values (v_key);
    if p_action = 'register' then
      if char_length(btrim(coalesce(a->>'name',''))) not between 2 and 80 then return '{"error":"invalid_name"}'; end if;
      if v_mob is null then return '{"error":"invalid_mobile"}'; end if;
      if char_length(v_pw) not between 6 and 72 then return '{"error":"weak_password"}'; end if;
      insert into public.members(name, mobile, pass_hash) values (btrim(a->>'name'), v_mob, crypt(v_pw, gen_salt('bf',10)))
        on conflict (mobile) do nothing returning * into m;
      if m.id is null then return '{"error":"mobile_used"}'; end if;
      -- শুধু এই ব্রাউজারের নিজের guest history যুক্ত হয়
      update public.guest_exam_usage set member_id = m.id where guest_id = p_guest and member_id is null;
    else
      select * into m from public.members where mobile = v_mob;
      if m.id is null or m.pass_hash <> crypt(v_pw, m.pass_hash) then return '{"error":"bad_login"}'; end if;
    end if;
    insert into public.member_sessions(token_hash, member_id) values (v_hash, m.id);
    return '{"ok":true}';
  end if;
  if p_action = 'logout' then delete from public.member_sessions where token_hash = v_hash; return '{"ok":true}'; end if;
  m := public._member(p_token);
  if m.id is null then return '{"error":"login_required"}'; end if;
  if p_action = 'pay' then
    if v_trx !~ '^[A-Z0-9]{6,30}$' then return '{"error":"invalid_trx"}'; end if;
    if public._mcq_norm_mobile(a->>'sender') is null then return '{"error":"invalid_mobile"}'; end if;
    if exists (select 1 from public.mcq_payments where trx_id = v_trx) then return '{"error":"duplicate_trx"}'; end if;
    if exists (select 1 from public.member_payments where member_id = m.id and status = 'pending') then return '{"error":"pending_exists"}'; end if;
    insert into public.member_payments(member_id, method, sender, trx_id, amount)
      values (m.id, a->>'method', public._mcq_norm_mobile(a->>'sender'), v_trx, l.price) on conflict (trx_id) do nothing;
    if not found then return '{"error":"duplicate_trx"}'; end if;
    return '{"ok":true}';
  end if;
  return jsonb_build_object('id', m.id, 'name', m.name, 'mobile', m.mobile, 'created', m.created_at, 'since', m.premium_since, 'until', m.premium_until,
    'premium', coalesce(m.premium_until > now(), false), 'price', l.price, 'days', l.days,
    'numbers', (select jsonb_build_object('bkash', bkash, 'nagad', nagad) from public.mcq_pay_settings where id = 1),
    'payments', coalesce((select jsonb_agg(to_jsonb(p) - 'member_id' - 'decided_by' order by p.id desc) from public.member_payments p where member_id = m.id), '[]'),
    'exams', coalesce((select jsonb_agg(jsonb_build_object('id', x.id, 'token', x.token, 'title', e.title, 'subject', e.subject, 'at', x.started_at, 'status', x.status,
      'total', x.total_questions, 'correct', x.correct_count, 'wrong', x.wrong_count, 'marks', x.obtained_marks, 'percent', x.percentage) order by x.started_at desc)
      from public.guest_exam_usage u join public.exam_attempts x on x.id = u.attempt_id join public.exams e on e.id = x.exam_id where u.member_id = m.id), '[]'));
end $$;

create or replace function public.member_admin(p_action text, a jsonb default '{}') returns jsonb
language plpgsql security definer set search_path = public, extensions, pg_temp as $$
declare p public.member_payments; l public.guest_limits;
begin
  if not public.is_mcq_admin() then raise exception 'forbidden'; end if;
  select * into l from public.guest_limits where id = 1;
  if p_action = 'decide' then
    update public.member_payments set status = case when (a->>'ok')::boolean then 'approved' else 'rejected' end,
      reason = a->>'reason', decided_at = now(), decided_by = auth.uid()
      where id = (a->>'id')::bigint and status = 'pending' returning * into p;
    if p.id is null then raise exception 'already_done'; end if;
    if p.status = 'approved' then
      update public.members set premium_since = case when premium_until > now() then premium_since else now() end,
        premium_until = greatest(coalesce(premium_until, now()), now()) + make_interval(hours => l.days * 24) where id = p.member_id;
    end if;
  elsif p_action = 'grant' then
    update public.members set premium_since = coalesce(premium_since, now()),
      premium_until = case when (a->>'days')::int <= 0 then now() else greatest(coalesce(premium_until, now()), now()) + make_interval(hours => (a->>'days')::int * 24) end
      where id = (a->>'id')::uuid;
  elsif p_action = 'password' then
    if char_length(coalesce(a->>'password','')) < 6 then raise exception 'weak_password'; end if;
    update public.members set pass_hash = crypt(a->>'password', gen_salt('bf',10)) where id = (a->>'id')::uuid;
    delete from public.member_sessions where member_id = (a->>'id')::uuid;
  elsif p_action = 'settings' then
    update public.guest_limits set price = (a->>'price')::int, days = (a->>'days')::int, daily_exams = (a->>'daily_exams')::int,
      max_questions = (a->>'max_questions')::int, enabled = (a->>'enabled')::boolean where id = 1;
  end if;
  if p_action <> 'list' then insert into public.member_audit(admin_id, action, data) values (auth.uid(), p_action, a - 'password'); end if;
  return jsonb_build_object('settings', (select to_jsonb(g) from public.guest_limits g where id = 1),
    'stats', jsonb_build_object('গেস্ট', (select count(distinct guest_id) from public.guest_exam_usage), 'পরীক্ষা', (select count(*) from public.guest_exam_usage),
      'সদস্য', (select count(*) from public.members), 'সক্রিয় Premium', (select count(*) from public.members where premium_until > now()),
      'মেয়াদোত্তীর্ণ', (select count(*) from public.members where premium_until <= now()),
      'অপেক্ষমাণ', (select count(*) from public.member_payments where status = 'pending'),
      'অনুমোদিত', (select count(*) from public.member_payments where status = 'approved'),
      'বাতিল', (select count(*) from public.member_payments where status = 'rejected'),
      'আজকের আয়', (select coalesce(sum(amount),0) from public.member_payments where status = 'approved' and (decided_at at time zone 'Asia/Dhaka')::date = (now() at time zone 'Asia/Dhaka')::date)),
    'members', coalesce((select jsonb_agg(to_jsonb(m) - 'pass_hash' order by created_at desc) from public.members m), '[]'),
    'payments', coalesce((select jsonb_agg(to_jsonb(y) order by y.id desc) from (select q.*, m.name, m.mobile from public.member_payments q join public.members m on m.id = q.member_id order by q.id desc limit 200) y), '[]'));
end $$;

create or replace function public.delete_mcq_attempt(p_attempt uuid, p_token uuid) returns void
language plpgsql security definer set search_path = public, pg_temp as $$
declare v bigint;
begin
  if exists (select 1 from public.guest_exam_usage where attempt_id = p_attempt and member_id is not null) then return; end if;
  delete from public.exam_attempts x using public.exams e where x.id = p_attempt and x.token = p_token and e.id = x.exam_id and e.is_auto returning e.id into v;
  delete from public.exams e where e.id = v and not exists (select 1 from public.exam_attempts where exam_id = e.id);
end $$;

revoke all on function public._member(text), public.member_api(text,text,uuid,text,jsonb), public.member_admin(text,jsonb) from public, anon, authenticated;
grant execute on function public.member_api(text,text,uuid,text,jsonb) to service_role;
grant execute on function public.member_admin(text,jsonb) to authenticated;

-- সক্রিয় Premium: কোনো সীমা নেই, paid পরীক্ষা ফ্রি
do $do$
declare d text := pg_get_functiondef('public.guest_start_exam(uuid,text,text,jsonb)'::regprocedure);
begin
  if position('_member(' in d) > 0 then return; end if;
  d := replace(d, 'case p_fn', $x$if (public._member(a->>'_s')).premium_until > now() and p_fn = 'start_mcq_exam' then
    perform set_config('bnj.paid_exam', a->>'p_exam_id', true);
  end if;
  case p_fn$x$);
  d := replace(d, 'if l.enabled then', $x$if l.enabled and not coalesce((public._member(a->>'_s')).premium_until > now(), false) then$x$);
  d := replace(d, 'on conflict do nothing;', $x$on conflict do nothing;
  update public.guest_exam_usage set member_id = (public._member(a->>'_s')).id where attempt_id = v_id and guest_id = p_guest;$x$);
  execute d;
end $do$;
commit;
