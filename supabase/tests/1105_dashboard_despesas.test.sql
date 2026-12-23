begin;
do $$
declare
  u uuid := gen_random_uuid();
  l uuid;
  agora timestamptz := '2026-12-23 12:00:00+01';
  lucro numeric;
begin
  insert into auth.users(id, email, aud, role)
  values (u, 'dashboard-despesas-' || u || '@teste.local', 'authenticated', 'authenticated');
  insert into public.lojas(nome, dono_id) values ('Loja teste despesas', u) returning id into l;
  insert into public.caixa_movimentos(loja_id, tipo, metodo, valor, descricao, origem, data_operacional, criado_em, criado_por)
  values (l, 'saida', 'dinheiro', 25, 'Despesa de teste', 'saida', date '2026-12-23', agora, u);
  perform set_config('role', 'authenticated', true);
  perform set_config('request.jwt.claims', json_build_object('sub', u, 'role', 'authenticated')::text, true);
  select d.lucro_hoje into strict lucro from public.dashboard_resumo(l, agora) d;
  assert lucro is not distinct from -25::numeric, format('Esperado lucro de -25 Kz; recebido %s', lucro);
end $$;
rollback;
