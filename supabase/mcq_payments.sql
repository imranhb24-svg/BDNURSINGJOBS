-- পেইড MCQ: mcq_exams.sql ও mcq_upgrade.sql চালানোর পর Supabase SQL Editor-এ চালান।
begin;
create table if not exists public.mcq_pay_settings (id int primary key check (id = 1), bkash text, nagad text);
insert into public.mcq_pay_settings (id) values (1) on conflict do nothing;
create table if not exists public.mcq_payments (
  id bigint generated always as identity primary key,
  exam_id bigint not null references public.exams(id) on delete cascade,
  name text not null, mobile text not null,
  method text not null check (method in ('bkash','nagad')),
  trx_id text not null unique,
  amount numeric(10,2) not null,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  created_at timestamptz not null default now()
);
alter table public.mcq_pay_settings enable row level security;
alter table public.mcq_payments enable row level security;
revoke all on public.mcq_pay_settings, public.mcq_payments from anon;
grant select, update on public.mcq_pay_settings, public.mcq_payments to authenticated;
drop policy if exists "admin pay settings" on public.mcq_pay_settings;
create policy "admin pay settings" on public.mcq_pay_settings for all to authenticated using (public.is_mcq_admin()) with check (public.is_mcq_admin());
drop policy if exists "admin payments" on public.mcq_payments;
create policy "admin payments" on public.mcq_payments for all to authenticated using (public.is_mcq_admin()) with check (public.is_mcq_admin());

create or replace function public.get_exam_payment_info(p_exam_id bigint)
returns jsonb language sql stable security definer set search_path = public, pg_temp as $$
  select jsonb_build_object('access', e.access, 'price', e.price, 'bkash', nullif(s.bkash,''), 'nagad', nullif(s.nagad,''))
  from public.exams e cross join public.mcq_pay_settings s where e.id = p_exam_id and e.is_published
$$;

create or replace function public.submit_mcq_payment(p_exam_id bigint, p_name text, p_mobile text, p_method text, p_trx text)
returns void language plpgsql security definer set search_path = public, pg_temp as $$
declare v_price numeric; v_mobile text := public._mcq_norm_mobile(p_mobile); v_trx text := upper(btrim(coalesce(p_trx,'')));
begin
  if char_length(btrim(coalesce(p_name,''))) not between 2 and 80 then raise exception 'invalid_name'; end if;
  if v_mobile is null then raise exception 'invalid_mobile'; end if;
  if v_trx !~ '^[A-Z0-9]{6,30}$' then raise exception 'invalid_trx'; end if;
  select price into v_price from public.exams where id = p_exam_id and is_published and access = 'paid';
  if not found then raise exception 'exam_not_found'; end if;
  insert into public.mcq_payments (exam_id, name, mobile, method, trx_id, amount)
  values (p_exam_id, btrim(p_name), v_mobile, p_method, v_trx, v_price);
exception when unique_violation then raise exception 'duplicate_trx';
end $$;

create or replace function public.start_paid_mcq_exam(p_exam_id bigint, p_name text, p_mobile text, p_email text, p_trx text)
returns jsonb language plpgsql security definer set search_path = public, pg_temp as $$
begin
  if exists (select 1 from public.mcq_payments where exam_id = p_exam_id and status = 'approved'
             and mobile = public._mcq_norm_mobile(p_mobile) and trx_id = upper(btrim(p_trx))) then
    perform set_config('bnj.paid_exam', p_exam_id::text, true);
  end if;
  return public.start_mcq_exam(p_exam_id, p_name, p_mobile, p_email);
end $$;

-- বর্তমান start_mcq_exam-এর শুধু পেইড বাধার লাইনটি বদলানো হয়
do $do$
declare d text := pg_get_functiondef('public.start_mcq_exam(bigint,text,text,text)'::regprocedure);
  old text := $q$if e.access = 'paid' then raise exception 'paid_not_available'; end if;$q$;
begin
  if position('bnj.paid_exam' in d) > 0 then return; end if;
  if position(old in d) = 0 then raise exception 'start_mcq_exam-এ প্রত্যাশিত লাইন পাওয়া যায়নি'; end if;
  execute replace(d, old, $q$if e.access = 'paid' and coalesce(current_setting('bnj.paid_exam', true), '') <> e.id::text then raise exception 'payment_required'; end if;$q$);
end $do$;

grant execute on function public.get_exam_payment_info(bigint), public.submit_mcq_payment(bigint,text,text,text,text), public.start_paid_mcq_exam(bigint,text,text,text,text) to anon, authenticated;
commit;
