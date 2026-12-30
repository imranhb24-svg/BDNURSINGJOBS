-- পুরো সাইটে এক পরীক্ষায় সর্বোচ্চ ১০০টি প্রশ্ন (ডেটাবেজেও)। আবার চালানো নিরাপদ। কোনো ডাটা বদলায় না।
do $$
declare f record; d text;
begin
  for f in select p.oid from pg_proc p join pg_namespace n on n.oid = p.pronamespace
           where n.nspname = 'public' and p.proname in ('start_bank_exam','start_model_test','start_model_test_v2') loop
    d := pg_get_functiondef(f.oid);
    d := replace(replace(d, 'between 1 and 200', 'between 1 and 100'), '(10,20,30,50,100,200)', '(10,20,30,50,100)');
    execute d;
  end loop;
end $$;
