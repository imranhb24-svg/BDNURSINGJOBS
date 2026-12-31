-- প্রোফাইলের নাম ও পাসওয়ার্ড বদলানো
create or replace function public.member_update(p_token text, a jsonb)
returns jsonb language plpgsql security definer set search_path = public, extensions, pg_temp as $$
declare m public.members; v_name text := btrim(coalesce(a->>'newname','')); v_new text := coalesce(a->>'newpass','');
begin
  m := public._member(p_token);
  if m.id is null then return '{"error":"login_required"}'; end if;
  if v_new <> '' then
    if (select count(*) from public.member_tries where key = 'pw:' || m.id and at > now() - interval '15 minutes') >= 8 then return '{"error":"too_many"}'; end if;
    insert into public.member_tries(key) values ('pw:' || m.id);
    if m.pass_hash <> crypt(coalesce(a->>'old',''), m.pass_hash) then return '{"error":"wrong_password"}'; end if;
    if char_length(v_new) not between 6 and 72 then return '{"error":"weak_password"}'; end if;
    update public.members set pass_hash = crypt(v_new, gen_salt('bf',10)) where id = m.id;
    delete from public.member_sessions where member_id = m.id and token_hash <> encode(sha256(convert_to(p_token,'UTF8')),'hex');
  else
    if char_length(v_name) not between 2 and 80 then return '{"error":"invalid_name"}'; end if;
    update public.members set name = v_name where id = m.id;
  end if;
  return '{"ok":true}';
end $$;
revoke all on function public.member_update(text,jsonb) from public, anon, authenticated;
grant execute on function public.member_update(text,jsonb) to service_role;
