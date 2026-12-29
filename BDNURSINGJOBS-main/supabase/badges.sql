-- Supabase → SQL Editor-এ একবার চালান
alter table public.courses add column if not exists badges text;
alter table public.articles add column if not exists badges text;
alter table public.results add column if not exists badges text;
alter table public.results add column if not exists image_url text;
notify pgrst, 'reload schema';
