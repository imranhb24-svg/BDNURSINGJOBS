-- মডেল টেস্ট v6: প্রতিটি বিষয়ে ইচ্ছামতো প্রশ্নসংখ্যা। model_test_v5.sql-এর পরে চালান। আবার চালানো নিরাপদ।
do $do$
declare
  d text := pg_get_functiondef('public.start_model_test_v3(jsonb,int,text,text,text)'::regprocedure);
  old_n constant text := 'v_n := p_total / v_k + case when r.i <= p_total % v_k then 1 else 0 end;';
begin
  if position('e->>''n''' in d) > 0 then return; end if;
  if position(old_n in d) = 0 or position('v_seen := public._mcq_seen' in d) = 0 then
    raise exception 'start_model_test_v3 ফাংশনটি প্রত্যাশিত রূপে নেই; কিছু বদলানো হয়নি';
  end if;
  d := replace(d, old_n, 'v_n := coalesce((select (e->>''n'')::int from jsonb_array_elements(p_config) e where e->>''g'' = r.grp), p_total / v_k + case when r.i <= p_total % v_k then 1 else 0 end);');
  d := replace(d, 'v_seen := public._mcq_seen', 'if exists (select 1 from jsonb_array_elements(p_config) e where e ? ''n'') and (
       exists (select 1 from jsonb_array_elements(p_config) e where coalesce(e->>''n'','''') !~ ''^[1-9][0-9]?[0-9]?$'')
       or (select sum((e->>''n'')::int) from jsonb_array_elements(p_config) e) <> p_total)
    then raise exception ''no_questions''; end if;
  v_seen := public._mcq_seen');
  execute d;
end $do$;
