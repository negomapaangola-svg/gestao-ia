-- Teste da 1105. Correr num ambiente de teste (branch Supabase), nunca em producao.
-- Tudo dentro de uma transaccao revertida. Espera-se NOTICE 'OK' no fim.
begin;
do $$
declare
  u_dono uuid := gen_random_uuid(); u_caixa uuid := gen_random_uuid(); u_arm uuid := gen_random_uuid(); u_outro uuid := gen_random_uuid();
  l1 uuid; l2 uuid; falhou boolean; r record;
begin
  insert into auth.users(id, email, aud, role) values
    (u_dono, 'dono@teste.local', 'authenticated', 'authenticated'), (u_caixa, 'caixa@teste.local', 'authenticated', 'authenticated'),
    (u_arm, 'arm@teste.local', 'authenticated', 'authenticated'), (u_outro, 'outro@teste.local', 'authenticated', 'authenticated');
  insert into public.lojas(nome, dono_id) values ('Loja Teste 1', u_dono) returning id into l1;
  insert into public.lojas(nome, dono_id) values ('Loja Teste 2', u_outro) returning id into l2;
  insert into public.membros(loja_id, user_id, papel) values (l1, u_caixa, 'caixa'), (l1, u_arm, 'armazem');

  perform set_config('role', 'authenticated', true);

  -- Armazem le o Dashboard, sem lucro
  perform set_config('request.jwt.claims', json_build_object('sub', u_arm, 'role', 'authenticated')::text, true);
  select * into r from public.dashboard_resumo(l1);
  assert r.vendas_hoje is not null, 'armazem sem vendas_hoje';
  assert r.caixa is not null, 'armazem sem caixa';
  assert r.lucro_hoje is null, 'armazem ve lucro';
  select * into r from public.resumo_extra(l1);
  assert r.total_a_receber is not null, 'armazem sem total a receber';
  assert r.pagamentos_clientes_mes is null, 'armazem ve o mes dos pagamentos';

  -- Dono continua com lucro
  perform set_config('request.jwt.claims', json_build_object('sub', u_dono, 'role', 'authenticated')::text, true);
  select * into r from public.dashboard_resumo(l1);
  assert r.lucro_hoje is not null, 'dono sem lucro';

  -- Caixa continua sem lucro
  perform set_config('request.jwt.claims', json_build_object('sub', u_caixa, 'role', 'authenticated')::text, true);
  select * into r from public.dashboard_resumo(l1);
  assert r.lucro_hoje is null, 'caixa ve lucro';

  -- Outra loja continua isolada
  perform set_config('request.jwt.claims', json_build_object('sub', u_outro, 'role', 'authenticated')::text, true);
  falhou := false; begin perform * from public.dashboard_resumo(l1); exception when others then falhou := true; end;
  assert falhou, 'outra loja le o dashboard';
  falhou := false; begin perform * from public.resumo_extra(l1); exception when others then falhou := true; end;
  assert falhou, 'outra loja le o resumo extra';

  -- Sem sessao
  perform set_config('request.jwt.claims', '', true);
  falhou := false; begin perform * from public.dashboard_resumo(l1); exception when others then falhou := true; end;
  assert falhou, 'anonimo le o dashboard';
  raise notice 'OK';
end $$;
rollback;
