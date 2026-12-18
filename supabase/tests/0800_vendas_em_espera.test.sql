-- Teste SQL da Sessão H (vendas em espera). NÃO EXECUTADO ainda.
-- Corre numa transação e termina em ROLLBACK. Usar só em base de testes ou branch Supabase.
begin;

do $$
declare
  u1 uuid := gen_random_uuid(); u2 uuid := gen_random_uuid(); u3 uuid := gen_random_uuid();
  l1 uuid := gen_random_uuid(); l2 uuid := gen_random_uuid();
  a1 uuid; p1 uuid := gen_random_uuid(); d1 uuid := gen_random_uuid();
  v_rev integer; v_res jsonb; v_res2 jsonb; n integer; v_stock numeric; v_cx numeric;
begin
  insert into auth.users (id, email) values (u1, u1||'@teste.local'), (u2, u2||'@teste.local'), (u3, u3||'@teste.local');
  insert into public.lojas (id, nome, dono_id) values (l1, 'Teste H1', u1), (l2, 'Teste H2', u3);
  insert into public.membros (loja_id, user_id, papel) values (l1, u1, 'dono') on conflict do nothing;
  insert into public.membros (loja_id, user_id, papel) values (l1, u2, 'caixa') on conflict do nothing;
  insert into public.membros (loja_id, user_id, papel) values (l2, u3, 'dono') on conflict do nothing;
  select id into a1 from public.armazens where loja_id = l1 order by nome limit 1;
  insert into public.produtos (id, loja_id, nome, unidade, preco_custo, preco_venda, ativo) values (p1, l1, 'Produto H', 'pcs', 50, 100, true);
  insert into public.stock_armazem (produto_id, armazem_id, loja_id, quantidade) values (p1, a1, l1, 10);

  perform set_config('request.jwt.claims', json_build_object('sub', u1, 'role', 'authenticated')::text, true);
  set local role authenticated;

  v_rev := public.guardar_venda_em_espera(l1, d1, 0, jsonb_build_array(jsonb_build_object('produto_id', p1, 'armazem_id', a1, 'quantidade', 2)));
  assert v_rev = 1, 'revisao inicial deve ser 1';
  assert public.guardar_venda_em_espera(l1, d1, 0, '[{"produto_id":"00000000-0000-0000-0000-000000000000","armazem_id":"00000000-0000-0000-0000-000000000000","quantidade":1}]'::jsonb) = 1, 'recriar nao altera';
  select count(*) into n from public.vendas_em_espera where id = d1;
  assert n = 1, 'sem duplicado';

  reset role;
  select quantidade into v_stock from public.stock_armazem where produto_id = p1 and armazem_id = a1;
  select count(*) into n from public.vendas where loja_id = l1;
  select count(*) into v_cx from public.caixa_movimentos where loja_id = l1;
  assert v_stock = 10 and n = 0 and v_cx = 0, 'rascunho nao altera stock, vendas ou caixa';

  perform set_config('request.jwt.claims', json_build_object('sub', u2, 'role', 'authenticated')::text, true);
  set local role authenticated;
  select count(*) into n from public.vendas_em_espera;
  assert n = 0, 'u2 nao ve rascunhos de u1';
  begin
    perform public.confirmar_venda_em_espera(l1, d1, 1, '[{"metodo":"dinheiro","valor":200}]'::jsonb);
    raise exception 'FALHA: u2 nao deve confirmar';
  exception when others then if sqlerrm like 'FALHA%' then raise; end if; end;
  reset role;

  perform set_config('request.jwt.claims', json_build_object('sub', u3, 'role', 'authenticated')::text, true);
  set local role authenticated;
  select count(*) into n from public.vendas_em_espera;
  assert n = 0, 'outra loja nao ve rascunhos';
  begin
    perform public.guardar_venda_em_espera(l1, d1, 1, '[]'::jsonb);
    raise exception 'FALHA: outra loja nao deve guardar';
  exception when others then if sqlerrm like 'FALHA%' then raise; end if; end;
  reset role;

  perform set_config('request.jwt.claims', json_build_object('sub', u1, 'role', 'authenticated')::text, true);
  set local role authenticated;
  v_rev := public.guardar_venda_em_espera(l1, d1, 1, jsonb_build_array(jsonb_build_object('produto_id', p1, 'armazem_id', a1, 'quantidade', 3)));
  assert v_rev = 2, 'revisao 2';
  begin
    perform public.guardar_venda_em_espera(l1, d1, 1, '[{"x":1}]'::jsonb);
    raise exception 'FALHA: revisao antiga deve falhar';
  exception when others then if sqlerrm like 'FALHA%' then raise; end if; end;

  v_res := public.confirmar_venda_em_espera(l1, d1, 2, '[{"metodo":"dinheiro","valor":300}]'::jsonb);
  v_res2 := public.confirmar_venda_em_espera(l1, d1, 2, '[{"metodo":"dinheiro","valor":300}]'::jsonb);
  assert v_res = v_res2, 'segunda confirmacao devolve o mesmo resultado';
  reset role;
  select count(*) into n from public.vendas where loja_id = l1;
  assert n = 1, 'so uma venda';
  select quantidade into v_stock from public.stock_armazem where produto_id = p1 and armazem_id = a1;
  assert v_stock = 7, 'stock baixou uma vez (10 - 3)';
  select coalesce(sum(valor), 0) into v_cx from public.caixa_movimentos where loja_id = l1;
  assert v_cx = 300, 'caixa recebeu 300 uma vez';

  perform set_config('request.jwt.claims', json_build_object('sub', u1, 'role', 'authenticated')::text, true);
  set local role authenticated;
  perform public.apagar_venda_em_espera(l1, d1);
  reset role;
  select count(*) into n from public.vendas_em_espera where id = d1;
  assert n = 1, 'rascunho concluido nao se apaga';

  raise notice 'TESTE 0800/0801 OK';
end $$;

rollback;
