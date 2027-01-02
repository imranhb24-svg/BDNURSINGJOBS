-- ইমেইল দিয়ে লগইন ও পাসওয়ার্ড রিসেট। পুরোনো সদস্য, পাসওয়ার্ড ও ফাংশন বদলায় না। আবার চালানো নিরাপদ।
begin;
alter table public.members add column if not exists email text;
create unique index if not exists members_email_idx on public.members (lower(email)) where email is not null;
create table if not exists public.member_resets (
  member_id uuid primary key references public.members(id) on delete cascade,
  code_hash text not null, expires_at timestamptz not null, tries int not null default 0);
alter table public.member_resets enable row level security;
revoke all on public.member_resets from anon, authenticated;

create or replace function public.member_email(p_action text, p_token text, p_ip text, a jsonb)
returns jsonb language plpgsql security definer set search_path = public, extensions, pg_temp as $$
declare m public.members; r public.member_resets; v_email text := lower(btrim(coalesce(a->>'email','')));
  v_pw text := coalesce(a->>'password',''); v_code text; v_key text;
begin
  if p_action = 'get' then
    m := public._member(p_token);
    return jsonb_build_object('email', m.email);
  end if;
  if char_length(v_email) > 120 or v_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then return '{"error":"invalid_email"}'; end if;

  if p_action = 'set' then
    m := public._member(p_token);
    if m.id is null then return '{"error":"login_required"}'; end if;
    if (select count(*) from public.member_tries where key = 'em:' || m.id and at > now() - interval '15 minutes') >= 8 then return '{"error":"too_many"}'; end if;
    insert into public.member_tries(key) values ('em:' || m.id);
    if m.pass_hash <> crypt(v_pw, m.pass_hash) then return '{"error":"wrong_password"}'; end if;
    if exists (select 1 from public.members where lower(email) = v_email and id <> m.id) then return '{"error":"email_used"}'; end if;
    update public.members set email = v_email where id = m.id;
    delete from public.member_resets where member_id = m.id;
    return '{"ok":true}';
  end if;

  v_key := p_action || ':' || v_email;
  if (select count(*) from public.member_tries where key = v_key and at > now() - interval '1 hour') >= case when p_action = 'forgot' then 3 else 10 end
    then return '{"error":"too_many"}'; end if;

  if p_action = 'login' then
    insert into public.member_tries(key) values (v_key);
    select * into m from public.members where lower(email) = v_email;
    if m.id is null or m.pass_hash <> crypt(v_pw, m.pass_hash) then return '{"error":"bad_login"}'; end if;
    insert into public.member_sessions(token_hash, member_id) values (encode(sha256(convert_to(p_token,'UTF8')),'hex'), m.id);
    return '{"ok":true}';
  end if;

  if p_action = 'forgot' then
    if (select count(*) from public.member_tries where key = 'fip:' || coalesce(p_ip,'') and at > now() - interval '1 hour') >= 6
       or (select count(*) from public.member_tries where key = 'fall' and at > now() - interval '24 hours') >= 90
      then return '{"error":"too_many"}'; end if;
    insert into public.member_tries(key) values (v_key), ('fip:' || coalesce(p_ip,''));
    select * into m from public.members where lower(email) = v_email;
    if m.id is null then return '{"ok":true}'; end if;  -- অ্যাকাউন্ট আছে কি না প্রকাশ করা হয় না
    v_code := lpad(((('x' || encode(gen_random_bytes(4),'hex'))::bit(32)::bigint) % 1000000)::text, 6, '0');
    insert into public.member_resets(member_id, code_hash, expires_at) values (m.id, crypt(v_code, gen_salt('bf',8)), now() + interval '15 minutes')
      on conflict (member_id) do update set code_hash = excluded.code_hash, expires_at = excluded.expires_at, tries = 0;
    insert into public.member_tries(key) values ('fall');
    return jsonb_build_object('ok', true, 'code', v_code);  -- কোড শুধু সার্ভার পায়
  end if;

  if p_action = 'reset' then
    if char_length(v_pw) not between 6 and 72 then return '{"error":"weak_password"}'; end if;
    select * into m from public.members where lower(email) = v_email;
    select * into r from public.member_resets where member_id = m.id and expires_at > now() for update;
    if r.member_id is null or r.tries >= 5 then return '{"error":"bad_code"}'; end if;
    if r.code_hash <> crypt(coalesce(a->>'code',''), r.code_hash) then
      update public.member_resets set tries = tries + 1 where member_id = m.id;
      return '{"error":"bad_code"}';
    end if;
    update public.members set pass_hash = crypt(v_pw, gen_salt('bf',10)) where id = m.id;
    delete from public.member_resets where member_id = m.id;
    delete from public.member_sessions where member_id = m.id;
    return '{"ok":true}';
  end if;
  return '{"error":"forbidden"}';
end $$;
revoke all on function public.member_email(text,text,text,jsonb) from public, anon, authenticated;
grant execute on function public.member_email(text,text,text,jsonb) to service_role;
notify pgrst, 'reload schema';
commit;
