-- Premium সদস্যের নিজের বেছে নেওয়া পরীক্ষার সময় (server-এ যাচাই)
do $do$
declare d text := pg_get_functiondef('public.guest_start_exam(uuid,text,text,jsonb)'::regprocedure);
begin
  if position('_min' in d) > 0 then return; end if;
  d := replace(d, 'insert into public.guest_exam_usage (attempt_id', $x$if (a->>'_min') ~ '^[0-9]{1,3}$' and (public._member(a->>'_s')).premium_until > now() then
    update public.exam_attempts set deadline = now() + make_interval(mins => least(greatest((a->>'_min')::int, 5), 180)) where id = v_id;
    r := jsonb_set(r, '{deadline}', to_jsonb(now() + make_interval(mins => least(greatest((a->>'_min')::int, 5), 180))));
  end if;
  insert into public.guest_exam_usage (attempt_id$x$);
  execute d;
end $do$;
