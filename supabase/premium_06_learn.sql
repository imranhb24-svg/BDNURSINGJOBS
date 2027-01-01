-- প্রিমিয়াম: ব্যাখ্যা, পারফরম্যান্স ও ভুল প্রশ্ন অনুশীলন। premium_03_members.sql-এর পরে চালান। আবার চালানো নিরাপদ।
begin;
create table if not exists public.member_practice (
  member_id uuid not null references public.members on delete cascade, qkey text not null,
  done_at timestamptz not null default now(), primary key (member_id, qkey));
alter table public.member_practice enable row level security;
revoke all on public.member_practice from anon, authenticated;
create or replace function public.member_learn(p_token text, p_done text default null) returns jsonb
language plpgsql security definer set search_path = public, pg_temp as $$
declare m public.members;
begin
  m := public._member(p_token);
  if m.id is null then return '{"error":"login"}'; end if;
  if m.premium_until is null or m.premium_until <= now() then return '{"error":"premium"}'; end if;
  if p_done is not null then
    insert into public.member_practice(member_id, qkey) values (m.id, p_done)
    on conflict (member_id, qkey) do update set done_at = now();
  end if;
  return jsonb_build_object('items', coalesce((
    select jsonb_agg(to_jsonb(t) order by t.at desc) from (
      select public._mcq_qkey(q.question) as k, q.question, q.option_a as a, q.option_b as b, q.option_c as c, q.option_d as d,
        lower(q.correct::text) as correct, lower(x.answers ->> q.id::text) as selected, q.explanation,
        coalesce(nullif(btrim(q.subject),''), nullif(btrim(e.subject),''), 'অন্যান্য') as subject,
        coalesce(nullif(btrim(q.topic),''), 'অন্যান্য') as topic, x.id as attempt, x.submitted_at as at,
        exists (select 1 from public.member_practice p where p.member_id = m.id
                and p.qkey = public._mcq_qkey(q.question) and p.done_at > x.submitted_at) as done
      from public.guest_exam_usage u
      join public.exam_attempts x on x.id = u.attempt_id and x.status = 'submitted'
      join public.exams e on e.id = x.exam_id
      join public.exam_questions q on q.exam_id = e.id
      where u.member_id = m.id
        and (e.show_answers = 'after_submit' or (e.show_answers = 'after_close' and e.ends_at < now()))
    ) t), '[]'::jsonb));
end $$;
revoke all on function public.member_learn(text,text) from public, anon, authenticated;
grant execute on function public.member_learn(text,text) to service_role;
commit;
