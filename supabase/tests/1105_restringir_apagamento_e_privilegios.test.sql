begin;
do $$
declare
  v text := case when current_setting('server_version_num')::int >= 170000
    then 'TRUNCATE, TRIGGER, REFERENCES, MAINTAIN' else 'TRUNCATE, TRIGGER, REFERENCES' end;
begin
  assert not exists (select 1 from pg_policies where schemaname = 'public' and tablename in ('lojas', 'armazens') and cmd in ('ALL', 'DELETE')), 'Politica de apagamento ainda existe';
  assert not exists (
    select 1 from pg_class c join pg_namespace n on n.oid = c.relnamespace
    where n.nspname = 'public' and c.relkind in ('r', 'p')
      and (has_table_privilege('authenticated', c.oid, v)
        or has_table_privilege('anon', c.oid, v))
  ), 'authenticated ou anon ainda tem privilegios nao operacionais em public';
  assert not exists (
    select 1 from pg_default_acl d
    join pg_roles r on r.oid = d.defaclrole
    join pg_namespace n on n.oid = d.defaclnamespace
    cross join lateral aclexplode(d.defaclacl) a
    join pg_roles g on g.oid = a.grantee
    where r.rolname = 'postgres' and n.nspname = 'public' and d.defaclobjtype = 'r'
      and g.rolname in ('authenticated', 'anon')
      and a.privilege_type in ('TRUNCATE', 'TRIGGER', 'REFERENCES', 'MAINTAIN')
  ), 'Privilegios por omissao de tabelas novas ainda incluem os nao operacionais';
end $$;
rollback;
