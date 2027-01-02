-- প্রশ্নব্যাংক ম্যানেজমেন্ট। Supabase > SQL Editor-এ পুরোটা চালান (question_bank_v2, auto_category, model_test ফাইলগুলোর পরে)।
-- কোনো প্রশ্ন, পরীক্ষা বা ফলাফল মোছে না। আবার চালানো নিরাপদ। পরে কোনো পুরোনো model_test/mcq SQL আবার চালালে এটিও আবার চালান।
begin;
create extension if not exists pg_trgm;
alter table public.question_bank
  add column if not exists status text not null default 'active' check (status in ('active','review','incorrect')),
  add column if not exists sort_order double precision,
  add column if not exists updated_at timestamptz not null default now();
alter table public.mcq_subjects add column if not exists sort int not null default 100;
alter table public.mcq_topics add column if not exists sort int not null default 100;
create index if not exists question_bank_trgm on public.question_bank using gin (question gin_trgm_ops);
create index if not exists exam_questions_qkey_idx on public.exam_questions (public._mcq_qkey(question));

alter table public.question_bank_history alter column old_row drop not null;
alter table public.question_bank_history add column if not exists new_row jsonb, add column if not exists actor text;
create index if not exists qbh_q_idx on public.question_bank_history (question_id, id desc);
revoke all on public.question_bank_history from anon, authenticated;

create or replace function public._qb_actor() returns text language sql stable as $$
  select nullif(current_setting('request.jwt.claims', true),'')::jsonb ->> 'email' $$;
create or replace function public._mcq_history() returns trigger language plpgsql security definer set search_path = public, pg_temp as $$
begin
  insert into question_bank_history(question_id, action, old_row, new_row, actor) values
    (coalesce(case when tg_op='INSERT' then new.id else old.id end, 0), tg_op,
     case when tg_op <> 'INSERT' then to_jsonb(old) end, case when tg_op <> 'DELETE' then to_jsonb(new) end, public._qb_actor());
  return null;
end $$;
drop trigger if exists question_bank_history_t on public.question_bank;
create trigger question_bank_history_t after insert or update or delete on public.question_bank for each row execute function public._mcq_history();

-- অ্যাডমিনের নিজের হাতে করা পরিবর্তনে স্বয়ংক্রিয় টপিক বদল/ডুপ্লিকেট বাদ চলবে না (qb.raw)
do $do$
begin
  if to_regprocedure('public._mcq_autocat()') is not null then
    drop trigger if exists question_bank_autocat on public.question_bank;
    create trigger question_bank_autocat before insert or update of subject, topic on public.question_bank for each row
      when (coalesce(current_setting('qb.raw', true),'') <> '1') execute function public._mcq_autocat();
  end if;
  if to_regprocedure('public._mcq_clean()') is not null then
    drop trigger if exists question_bank_zz_clean on public.question_bank;
    create trigger question_bank_zz_clean before insert or update of subject, topic on public.question_bank for each row
      when (coalesce(current_setting('qb.raw', true),'') <> '1') execute function public._mcq_clean();
  end if;
end $do$;

-- নতুন পরীক্ষা ও পড়াশোনায় শুধু Active প্রশ্ন
create or replace view public.question_bank_live as select * from public.question_bank where status = 'active';
revoke all on public.question_bank_live from public, anon, authenticated;
do $do$
declare r record; d text; n text;
begin
  for r in select p.oid, p.proname from pg_proc p join pg_namespace s on s.oid = p.pronamespace
    where s.nspname = 'public' and p.prokind = 'f' and p.prorettype <> 'trigger'::regtype
      and p.proname !~ '^(qb_|_qb_)' and p.proname not in ('admin_bank_existing','admin_bank_duplicates')
  loop
    d := pg_get_functiondef(r.oid);
    n := regexp_replace(d, '\m(from|join)(\s+)(public\.)?question_bank\M', '\1\2public.question_bank_live', 'gi');
    if r.proname = 'mcq_study_questions' then n := replace(n, 'order by id limit 20', 'order by coalesce(sort_order, id), id limit 20'); end if;
    if r.proname = 'mcq_study_index' then n := regexp_replace(n, 'order by s\.name\)', 'order by s.sort, s.name)'); end if;
    if n <> d then execute n; end if;
  end loop;
end $do$;

create or replace function public._qb_admin() returns void language plpgsql security definer set search_path = public, pg_temp as $$
begin
  if not public.is_mcq_admin() then raise exception 'forbidden'; end if;
  perform set_config('qb.raw', '1', true);
end $$;

create or replace function public._qb_filter(f jsonb) returns setof public.question_bank language sql stable set search_path = public, pg_temp as $$
  select b.* from public.question_bank b,
    lateral (select '%' || replace(replace(replace(btrim(coalesce(f->>'q','')), '\','\\'), '%','\%'), '_','\_') || '%' as k, btrim(coalesce(f->>'q','')) as raw) s
  where (s.raw = '' or concat_ws(' ', b.question, b.option_a, b.option_b, b.option_c, b.option_d, b.explanation, b.subject, b.topic) ilike s.k
         or (s.raw ~ '^#?[0-9]{1,18}$' and b.id = ltrim(s.raw,'#')::bigint))
    and (coalesce(f->>'subject','') = '' or b.subject = f->>'subject')
    and (coalesce(f->>'topic','') = '' or b.topic = f->>'topic')
    and (coalesce(f->>'correct','') = '' or b.correct = f->>'correct')
    and (coalesce(f->>'status','') = '' or b.status = f->>'status' or (f->>'status' = 'inactive' and b.status <> 'active'))
    and case coalesce(f->>'quality','')
      when 'expl' then btrim(coalesce(b.explanation,'')) <> ''
      when 'noexpl' then btrim(coalesce(b.explanation,'')) = ''
      when 'recent' then b.created_at > now() - interval '7 days'
      when 'options' then '' in (btrim(b.option_a), btrim(b.option_b), btrim(b.option_c), btrim(b.option_d))
      when 'answer' then coalesce(btrim(case b.correct when 'A' then b.option_a when 'B' then b.option_b when 'C' then b.option_c when 'D' then b.option_d end),'') = ''
      when 'nosubject' then btrim(coalesce(b.subject,'')) = ''
      when 'notopic' then btrim(coalesce(b.topic,'')) = ''
      else true end
$$;

create or replace function public.qb_search(f jsonb, p_limit int default 50, p_offset int default 0) returns jsonb
language plpgsql security definer set search_path = public, pg_temp as $$
declare o text := coalesce(f->>'sort','new'); v jsonb;
begin
  perform public._qb_admin();
  select jsonb_build_object('total', (select count(*) from public._qb_filter(f)),
    'rows', coalesce((select jsonb_agg(to_jsonb(x)) from (
      select * from public._qb_filter(f) q order by
        case when o='order' then q.subject end, case when o='order' then q.topic end, case when o='order' then coalesce(q.sort_order, q.id) end,
        case when o='old' then q.created_at end, case when o='new' then q.created_at end desc,
        case when o in ('id_asc','old','order') then q.id end, q.id desc
      limit least(greatest(p_limit,1),1000) offset greatest(p_offset,0)) x), '[]'::jsonb)) into v;
  return v;
end $$;

create or replace function public.qb_ids(f jsonb) returns bigint[] language plpgsql security definer set search_path = public, pg_temp as $$
begin perform public._qb_admin(); return array(select id from public._qb_filter(f) order by id limit 20000); end $$;

create or replace function public.qb_save(p_id bigint, d jsonb) returns bigint language plpgsql security definer set search_path = public, pg_temp as $$
declare r public.question_bank; v bigint;
begin
  perform public._qb_admin();
  r := jsonb_populate_record(null::public.question_bank, d);
  if char_length(btrim(coalesce(r.question,''))) < 3 or '' in (btrim(coalesce(r.option_a,'')), btrim(coalesce(r.option_b,'')), btrim(coalesce(r.option_c,'')), btrim(coalesce(r.option_d,'')))
     or coalesce(r.correct,'') not in ('A','B','C','D') then raise exception 'invalid'; end if;
  if p_id is null then
    insert into public.question_bank(question, option_a, option_b, option_c, option_d, correct, explanation, subject, topic, subtopic, source, difficulty, marks, status)
    values (btrim(r.question), r.option_a, r.option_b, r.option_c, r.option_d, r.correct, r.explanation, r.subject, r.topic, r.subtopic, r.source,
      coalesce(r.difficulty,'medium'), coalesce(r.marks,1), coalesce(r.status,'active')) returning id into v;
  else
    update public.question_bank set question = btrim(r.question), option_a = r.option_a, option_b = r.option_b, option_c = r.option_c, option_d = r.option_d,
      correct = r.correct, explanation = r.explanation, subject = r.subject, topic = r.topic, status = coalesce(r.status, status),
      difficulty = coalesce(r.difficulty, difficulty), marks = coalesce(r.marks, marks), updated_at = now() where id = p_id returning id into v;
    if v is null then raise exception 'not_found'; end if;
  end if;
  return v;
end $$;

create or replace function public.qb_log(p_action text, p_detail jsonb) returns void language plpgsql security definer set search_path = public, pg_temp as $$
begin
  perform public._qb_admin();
  insert into public.question_bank_history(question_id, action, new_row, actor) values (0, left(p_action,40), p_detail, public._qb_actor());
end $$;

create or replace function public.qb_bulk(p_ids bigint[], p_action text, v jsonb default '{}') returns int
language plpgsql security definer set search_path = public, pg_temp as $$
declare n int; base double precision;
begin
  perform public._qb_admin();
  if coalesce(cardinality(p_ids),0) not between 1 and 20000 then raise exception 'invalid'; end if;
  if p_action = 'move' then
    if btrim(coalesce(v->>'subject','')) = '' and btrim(coalesce(v->>'topic','')) = '' then raise exception 'invalid'; end if;
    -- শুধু বিষয় বদলালে পুরোনো টপিক থাকে
    update public.question_bank set subject = coalesce(nullif(v->>'subject',''), subject), topic = coalesce(nullif(v->>'topic',''), topic), updated_at = now() where id = any(p_ids);
    insert into public.mcq_topics(subject, name) select distinct subject, topic from public.question_bank
      where id = any(p_ids) and subject in (select name from public.mcq_subjects) and btrim(coalesce(topic,'')) <> '' on conflict do nothing;
  elsif p_action = 'status' then
    update public.question_bank set status = v->>'status', updated_at = now() where id = any(p_ids);
  elsif p_action = 'delete' then
    delete from public.question_bank where id = any(p_ids);
  elsif p_action in ('top','bottom') then
    select case when p_action='top' then min(coalesce(sort_order,id)) - cardinality(p_ids) - 1 else max(coalesce(sort_order,id)) end into base from public.question_bank;
    update public.question_bank q set sort_order = base + u.i from unnest(p_ids) with ordinality u(id,i) where q.id = u.id;
  else raise exception 'invalid';
  end if;
  get diagnostics n = row_count;
  perform public.qb_log('BULK', jsonb_build_object('action', p_action, 'count', n, 'value', v));
  return n;
end $$;

-- একই বিষয়-টপিকের ভেতরে অবস্থান বদল (১ = সবার আগে)
create or replace function public.qb_position(p_id bigint, p_pos int default null, p_step int default 0) returns int
language plpgsql security definer set search_path = public, pg_temp as $$
declare q public.question_bank; ids bigint[]; cur int; pos int;
begin
  perform public._qb_admin();
  select * into q from public.question_bank where id = p_id;
  if not found then raise exception 'not_found'; end if;
  ids := array(select id from public.question_bank where subject is not distinct from q.subject and topic is not distinct from q.topic order by coalesce(sort_order,id), id);
  cur := array_position(ids, p_id);
  pos := greatest(1, least(cardinality(ids), coalesce(p_pos, cur + p_step)));
  ids := array_remove(ids, p_id);
  ids := ids[1:pos-1] || p_id || ids[pos:];
  update public.question_bank b set sort_order = u.i from unnest(ids) with ordinality u(id,i) where b.id = u.id and b.sort_order is distinct from u.i;
  return pos;
end $$;

create or replace function public.qb_usage(p_ids bigint[]) returns jsonb language plpgsql security definer set search_path = public, pg_temp as $$
declare v jsonb;
begin
  perform public._qb_admin();
  with u as (
    select distinct e.id, e.title, e.is_published, e.is_auto from public.question_bank b
    join public.exam_questions x on public._mcq_qkey(x.question) = public._mcq_qkey(b.question)
    join public.exams e on e.id = x.exam_id where b.id = any(p_ids))
  select jsonb_build_object('exams', count(*), 'active', count(*) filter (where is_published),
    'attempts', (select count(*) from public.exam_attempts a where a.exam_id in (select id from u)),
    'names', coalesce((select jsonb_agg(title) from (select title from u order by is_auto, id desc limit 10) t), '[]'::jsonb)) into v from u;
  return v;
end $$;

create or replace function public.qb_duplicates(p_mode text, p_subject text default '') returns jsonb
language plpgsql security definer set search_path = public, pg_temp as $$
declare v jsonb;
begin
  perform public._qb_admin();
  if p_mode = 'similar' then
    perform set_config('pg_trgm.similarity_threshold', '0.6', true);
    select coalesce(jsonb_agg(g), '[]'::jsonb) into v from (
      select jsonb_build_array(to_jsonb(a), to_jsonb(b)) g from public.question_bank a
      join public.question_bank b on b.id > a.id and a.question % b.question
      where (p_subject = '' or a.subject = p_subject) order by similarity(a.question, b.question) desc limit 50) t;
  else
    -- exact: হুবহু; normal: ফাঁকা জায়গা ও যতিচিহ্নের পার্থক্য বাদ দিয়ে
    select coalesce(jsonb_agg(g), '[]'::jsonb) into v from (
      select jsonb_agg(to_jsonb(q) order by q.id) g from public.question_bank q
      where p_subject = '' or q.subject = p_subject
      group by case when p_mode = 'exact' then btrim(q.question) else regexp_replace(lower(normalize(q.question)), '[[:space:][:punct:]।‘’“”–—]+', '', 'g') end
      having count(*) > 1 limit 50) t;
  end if;
  return v;
end $$;

create or replace function public.qb_stats() returns jsonb language plpgsql security definer set search_path = public, pg_temp as $$
declare v jsonb;
begin
  perform public._qb_admin();
  select jsonb_build_object(
    'total', count(*), 'review', count(*) filter (where status='review'), 'incorrect', count(*) filter (where status='incorrect'),
    'noexpl', count(*) filter (where btrim(coalesce(explanation,''))=''), 'recent', count(*) filter (where created_at > now() - interval '7 days'),
    'deleted', (select count(*) from public.question_bank_history where action='DELETE'),
    'subjects', (select coalesce(jsonb_agg(x order by x.sort, x.name), '[]'::jsonb) from (
       select s.name, s.grp, s.sort, (select count(*) from public.question_bank b where b.subject=s.name) n,
         (select coalesce(jsonb_agg(jsonb_build_object('name', t.name, 'n', (select count(*) from public.question_bank b where b.subject=s.name and b.topic=t.name)) order by t.sort, t.name), '[]'::jsonb)
          from public.mcq_topics t where t.subject=s.name) topics
       from public.mcq_subjects s) x)) into v from public.question_bank;
  return v;
end $$;

-- বিষয় ও টপিক। প্রশ্ন থাকলে মোছা যায় না।
create or replace function public.qb_taxonomy(p_action text, p_subject text, p_topic text default '', v text default '', p_grp text default '') returns void
language plpgsql security definer set search_path = public, pg_temp as $$
declare nm text := btrim(coalesce(v,''));
begin
  perform public._qb_admin();
  if p_action = 'add' then
    if p_topic <> '' then insert into mcq_topics(subject,name) values (p_subject, btrim(p_topic));
    else insert into mcq_subjects(name,grp) values (btrim(p_subject), coalesce(nullif(p_grp,''),'নার্সিং টেকনিক্যাল')); end if;
  elsif p_action = 'rename' then
    if nm = '' then raise exception 'invalid'; end if;
    if p_topic <> '' then
      update mcq_topics set name = nm where subject = p_subject and name = p_topic;
      update question_bank set topic = nm where subject = p_subject and topic = p_topic;
    else
      update mcq_subjects set name = nm where name = p_subject;
      update question_bank set subject = nm where subject = p_subject;
    end if;
  elsif p_action = 'delete' then
    if exists (select 1 from question_bank where subject = p_subject and (p_topic = '' or topic = p_topic)) then raise exception 'has_questions'; end if;
    if p_topic <> '' then delete from mcq_topics where subject = p_subject and name = p_topic;
    else delete from mcq_subjects where name = p_subject; end if;
  elsif p_action = 'sort' then
    if p_topic <> '' then update mcq_topics set sort = nm::int where subject = p_subject and name = p_topic;
    else update mcq_subjects set sort = nm::int where name = p_subject; end if;
  elsif p_action = 'move_topic' then
    if nm = '' or nm = p_subject then raise exception 'invalid'; end if;
    insert into mcq_topics(subject,name) values (nm, p_topic) on conflict do nothing;
    update question_bank set subject = nm where subject = p_subject and topic = p_topic;
    delete from mcq_topics where subject = p_subject and name = p_topic;
  elsif p_action = 'move_all' then
    if nm = '' or nm = p_subject then raise exception 'invalid'; end if;
    insert into mcq_topics(subject,name) select nm, name from mcq_topics where subject = p_subject on conflict do nothing;
    update question_bank set subject = nm where subject = p_subject;
  else raise exception 'invalid';
  end if;
  perform qb_log('TAXONOMY', jsonb_build_object('action', p_action, 'subject', p_subject, 'topic', p_topic, 'value', v));
end $$;

create or replace function public.qb_history(p_question bigint default null, p_deleted boolean default false, p_offset int default 0) returns jsonb
language plpgsql security definer set search_path = public, pg_temp as $$
begin
  perform public._qb_admin();
  return coalesce((select jsonb_agg(to_jsonb(x)) from (
    select id, question_id, action, old_row, new_row, actor, changed_at from question_bank_history
    where (p_question is null or question_id = p_question) and (not p_deleted or action = 'DELETE')
    order by id desc limit 50 offset greatest(p_offset,0)) x), '[]'::jsonb);
end $$;

create or replace function public.qb_restore(p_history bigint[], p_purge boolean default false) returns int
language plpgsql security definer set search_path = public, pg_temp as $$
declare h record; r public.question_bank; n int := 0;
begin
  perform public._qb_admin();
  for h in select * from question_bank_history where id = any(p_history) and action = 'DELETE' for update loop
    if p_purge then
      -- পরীক্ষার প্রশ্ন আলাদা কপি, তাই ইতিহাস মুছলেও পুরোনো ফলাফল অক্ষত থাকে
      delete from question_bank_history where question_id = h.question_id;
    else
      r := jsonb_populate_record(null::public.question_bank, h.old_row);
      r.status := coalesce(r.status,'active'); r.updated_at := now();
      if exists (select 1 from question_bank where id = r.id) then continue; end if;
      insert into question_bank overriding system value select r.*;
      update question_bank_history set action = 'RESTORED' where id = h.id;
    end if;
    n := n + 1;
  end loop;
  perform qb_log(case when p_purge then 'PURGE' else 'RESTORE' end, jsonb_build_object('count', n));
  return n;
end $$;

do $do$
declare r record;
begin
  for r in select p.oid::regprocedure::text f, p.proname from pg_proc p join pg_namespace s on s.oid=p.pronamespace where s.nspname='public' and p.proname ~ '^_?qb_' loop
    execute format('revoke all on function %s from public, anon, authenticated', r.f);
    if r.proname ~ '^qb_' then execute format('grant execute on function %s to authenticated', r.f); end if;
  end loop;
end $do$;
commit;
