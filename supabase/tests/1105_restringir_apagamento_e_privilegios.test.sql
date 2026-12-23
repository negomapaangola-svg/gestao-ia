begin;
do $$
begin
  assert not exists (select 1 from pg_policies where schemaname = 'public' and tablename in ('lojas', 'armazens') and cmd in ('ALL', 'DELETE')), 'Politica de apagamento ainda existe';
  assert not exists (
    select 1 from pg_class c join pg_namespace n on n.oid = c.relnamespace
    where n.nspname = 'public' and c.relkind in ('r', 'p')
      and has_table_privilege('authenticated', c.oid, 'TRUNCATE, TRIGGER, REFERENCES')
  ), 'authenticated ainda tem privilegios nao operacionais em public';
end $$;
rollback;
