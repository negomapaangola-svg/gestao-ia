-- Teste da 1104. Correr num ambiente de teste (branch Supabase), nunca em producao.
-- Tudo dentro de uma transaccao revertida. Espera-se NOTICE 'OK' no fim.
begin;
do $$
declare
  u_dono uuid := gen_random_uuid(); u_caixa uuid := gen_random_uuid(); u_arm uuid := gen_random_uuid(); u_outro uuid := gen_random_uuid();
  l1 uuid; l2 uuid; a1 uuid; a2 uuid; falhou boolean;
begin
  insert into auth.users(id, email, aud, role) values
    (u_dono, 'dono@teste.local', 'authenticated', 'authenticated'), (u_caixa, 'caixa@teste.local', 'authenticated', 'authenticated'),
    (u_arm, 'arm@teste.local', 'authenticated', 'authenticated'), (u_outro, 'outro@teste.local', 'authenticated', 'authenticated');
  insert into public.lojas(nome, dono_id) values ('Loja Teste 1', u_dono) returning id into l1;
  insert into public.lojas(nome, dono_id) values ('Loja Teste 2', u_outro) returning id into l2;
  insert into public.membros(loja_id, user_id, papel) values (l1, u_caixa, 'caixa'), (l1, u_arm, 'armazem');
  select id into a1 from public.armazens where loja_id = l1 and nome = 'Loja';
  select id into a2 from public.armazens where loja_id = l1 and id <> a1 limit 1;

  perform set_config('role', 'authenticated', true);

  -- Armazem guarda dias e renomeia
  perform set_config('request.jwt.claims', json_build_object('sub', u_arm, 'role', 'authenticated')::text, true);
  perform public.guardar_definicoes_loja(l1, 60, 20);
  perform public.renomear_armazem(l1, a1, 'Loja Frente');
  assert (select dias_parado from public.definicoes_loja where loja_id = l1) = 60, 'armazem nao guardou dias_parado';
  assert (select dias_validade from public.definicoes_loja where loja_id = l1) = 20, 'armazem nao guardou dias_validade';
  assert (select nome from public.armazens where id = a1) = 'Loja Frente', 'armazem nao renomeou';

  -- Validacoes continuam a valer para o Armazem
  falhou := false; begin perform public.guardar_definicoes_loja(l1, 0, 30); exception when others then falhou := true; end;
  assert falhou, 'armazem guardou 0 dias';
  falhou := false; begin perform public.guardar_definicoes_loja(l1, 30, 366); exception when others then falhou := true; end;
  assert falhou, 'armazem guardou 366 dias';
  falhou := false; begin perform public.renomear_armazem(l1, a1, '  '); exception when others then falhou := true; end;
  assert falhou, 'armazem aceitou nome vazio';
  falhou := false; begin perform public.renomear_armazem(l1, a1, lower((select nome from public.armazens where id = a2))); exception when others then falhou := true; end;
  assert falhou, 'armazem aceitou nome repetido';

  -- Dono continua a poder
  perform set_config('request.jwt.claims', json_build_object('sub', u_dono, 'role', 'authenticated')::text, true);
  perform public.guardar_definicoes_loja(l1, 45, 15);
  perform public.renomear_armazem(l1, a1, 'Loja Principal');
  assert (select dias_parado from public.definicoes_loja where loja_id = l1) = 45, 'dono nao guardou dias';

  -- Caixa continua bloqueado
  perform set_config('request.jwt.claims', json_build_object('sub', u_caixa, 'role', 'authenticated')::text, true);
  falhou := false; begin perform public.guardar_definicoes_loja(l1, 10, 10); exception when others then falhou := true; end;
  assert falhou, 'caixa guardou definicoes';
  falhou := false; begin perform public.renomear_armazem(l1, a1, 'X'); exception when others then falhou := true; end;
  assert falhou, 'caixa renomeou armazem';

  -- Outra loja continua isolada
  perform set_config('request.jwt.claims', json_build_object('sub', u_outro, 'role', 'authenticated')::text, true);
  falhou := false; begin perform public.guardar_definicoes_loja(l1, 10, 10); exception when others then falhou := true; end;
  assert falhou, 'outra loja alterou definicoes';
  falhou := false; begin perform public.renomear_armazem(l1, a1, 'Y'); exception when others then falhou := true; end;
  assert falhou, 'outra loja renomeou armazem';

  -- Sem sessao
  perform set_config('request.jwt.claims', '', true);
  falhou := false; begin perform public.renomear_armazem(l1, a1, 'Z'); exception when others then falhou := true; end;
  assert falhou, 'anonimo renomeou armazem';
  raise notice 'OK';
end $$;
rollback;
