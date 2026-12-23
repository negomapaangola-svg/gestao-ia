drop policy lojas_delete on public.lojas;
drop policy armazens_delete on public.armazens;

-- MAINTAIN so existe no Postgres 17+; em versoes anteriores a lista fica sem ele.
do $$
declare
  v text := case when current_setting('server_version_num')::int >= 170000
    then 'truncate, trigger, references, maintain' else 'truncate, trigger, references' end;
begin
  execute format('revoke %s on all tables in schema public from authenticated, anon', v);
  execute format('alter default privileges for role postgres in schema public revoke %s on tables from authenticated, anon', v);
end $$;
