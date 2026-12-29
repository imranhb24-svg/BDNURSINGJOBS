-- ভিজিট গোনা: Supabase → SQL Editor-এ একবার চালান
create table if not exists site_visits (id int primary key, total bigint not null default 0);
insert into site_visits (id) values (1) on conflict do nothing;
alter table site_visits enable row level security;

create or replace function site_visit(p_new boolean) returns bigint
language sql security definer set search_path = public as $$
  update site_visits set total = total + case when p_new then 1 else 0 end where id = 1 returning total;
$$;
grant execute on function site_visit(boolean) to anon, authenticated;
