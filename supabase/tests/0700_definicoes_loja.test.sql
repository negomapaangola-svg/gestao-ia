-- Teste da 0700. Correr num ambiente de teste (branch Supabase), nunca em producao.
-- Tudo dentro de uma transaccao revertida. Espera-se: nenhuma excecao inesperada e NOTICE 'OK' no fim.
begin;
do $$
declare
  u_dono uuid := gen_random_uuid(); u_caixa uuid := gen_random_uuid(); u_arm uuid := gen_random_uuid(); u_outro uuid := gen_random_uuid();
  l1 uuid; l2 uuid; a1 uuid; falhou boolean; n int;
  procedure_dummy int;
begin
  insert into auth.users(id, email, aud, role) values
    (u_dono, 'dono@teste.local', 'authenticated', 'authenticated'), (u_caixa, 'caixa@teste.local', 'authenticated', 'authenticated'),
    (u_arm, 'arm@teste.local', 'authenticated', 'authenticated'), (u_outro, 'outro@teste.local', 'authenticated', 'authenticated');
  insert into public.lojas(nome, dono_id) values ('Loja Teste 1', u_dono) returning id into l1;
  insert into public.lojas(nome, dono_id) values ('Loja Teste 2', u_outro) returning id into l2;
  insert into public.membros(loja_id, user_id, papel) values (l1, u_caixa, 'caixa'), (l1, u_arm, 'armazem');
  select id into a1 from public.armazens where loja_id = l1 and nome = 'Loja';
  select count(*) into n from public.definicoes_loja where loja_id in (l1, l2);
  assert n = 2, 'definicoes por defeito nao criadas';

  perform set_config('role', 'authenticated', true);

  -- Dono guarda e renomeia
  perform set_config('request.jwt.claims', json_build_object('sub', u_dono, 'role', 'authenticated')::text, true);
  perform public.guardar_definicoes_loja(l1, 45, 15);
  perform public.renomear_armazem(l1, a1, 'Loja Principal');
  assert (select dias_parado from public.definicoes_loja where loja_id = l1) = 45, 'dias_parado nao guardado';
  assert (select nome from public.armazens where id = a1) = 'Loja Principal', 'nome nao guardado';
  assert (select count(*) from public.armazens where loja_id = l1) = 2, 'armazens alterados';

  -- Valores invalidos
  falhou := false; begin perform public.guardar_definicoes_loja(l1, 0, 30); exception when others then falhou := true; end;
  assert falhou, 'aceitou 0 dias';
  falhou := false; begin perform public.guardar_definicoes_loja(l1, 30, 366); exception when others then falhou := true; end;
  assert falhou, 'aceitou 366 dias';
  falhou := false; begin perform public.renomear_armazem(l1, a1, '  '); exception when others then falhou := true; end;
  assert falhou, 'aceitou nome vazio';
  falhou := false; begin update public.armazens set loja_id = l2 where id = a1; exception when others then falhou := true; end;
  assert falhou, 'moveu armazem de loja';

  -- Caixa e Armazem nao alteram
  perform set_config('request.jwt.claims', json_build_object('sub', u_caixa, 'role', 'authenticated')::text, true);
  falhou := false; begin perform public.guardar_definicoes_loja(l1, 10, 10); exception when others then falhou := true; end;
  assert falhou, 'caixa guardou definicoes';
  falhou := false; begin perform public.renomear_armazem(l1, a1, 'X'); exception when others then falhou := true; end;
  assert falhou, 'caixa renomeou armazem';
  perform set_config('request.jwt.claims', json_build_object('sub', u_arm, 'role', 'authenticated')::text, true);
  falhou := false; begin perform public.guardar_definicoes_loja(l1, 10, 10); exception when others then falhou := true; end;
  assert falhou, 'armazem guardou definicoes';

  -- Isolamento entre lojas
  perform set_config('request.jwt.claims', json_build_object('sub', u_outro, 'role', 'authenticated')::text, true);
  assert (select count(*) from public.definicoes_loja where loja_id = l1) = 0, 'outra loja le definicoes';
  falhou := false; begin perform public.guardar_definicoes_loja(l1, 10, 10); exception when others then falhou := true; end;
  assert falhou, 'outra loja alterou definicoes';
  falhou := false; begin perform public.renomear_armazem(l1, a1, 'Y'); exception when others then falhou := true; end;
  assert falhou, 'outra loja renomeou armazem';
  raise notice 'OK';
end $$;
rollback;
