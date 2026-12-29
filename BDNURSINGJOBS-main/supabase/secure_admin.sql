-- শুধু mcq_admins তালিকার অ্যাডমিন যেন লিখতে পারে। Supabase > SQL Editor-এ চালান।
do $$
declare p record; q text;
begin
  if to_regprocedure('public.is_mcq_admin()') is null then
    raise exception 'আগে mcq_upgrade.sql চালান';
  end if;
  if not exists (select 1 from public.mcq_admins) then
    raise exception 'আগে নিজের User UID mcq_admins টেবিলে যোগ করুন';
  end if;
  for p in select * from pg_policies
    where schemaname in ('public','storage') and roles = '{authenticated}'
      and coalesce(qual,'') || coalesce(with_check,'') not like '%is_mcq_admin%'
  loop
    q := format('alter policy %I on %I.%I', p.policyname, p.schemaname, p.tablename);
    if p.qual is not null then q := q || format(' using ((%s) and public.is_mcq_admin())', p.qual); end if;
    if p.with_check is not null then q := q || format(' with check ((%s) and public.is_mcq_admin())', p.with_check); end if;
    execute q;
  end loop;
end $$;

-- যাচাই: নিচের তালিকায় INSERT/UPDATE/DELETE/ALL নিয়মে is_mcq_admin আছে কিনা দেখুন
select schemaname, tablename, policyname, roles, cmd, qual, with_check from pg_policies
where schemaname in ('public','storage') order by 1,2;
