-- Teste SQL da migracao 1101 (search_path das funcoes definer).
-- Corre numa transacao e termina em ROLLBACK. Usar so em base de testes ou branch Supabase.
begin;

do $$
declare
  ud uuid := gen_random_uuid(); uc uuid := gen_random_uuid(); ux uuid := gen_random_uuid();
  l1 uuid := gen_random_uuid(); l2 uuid := gen_random_uuid();
  a1 uuid; p1 uuid; cl uuid := gen_random_uuid();
  n integer; v_q numeric;
begin
  insert into auth.users (id, email) values (ud, ud||'@teste.local'), (uc, uc||'@teste.local'), (ux, ux||'@teste.local');
  insert into public.lojas (id, nome, dono_id) values (l1, 'Teste 1101 A', ud), (l2, 'Teste 1101 B', ux);
  insert into public.membros (loja_id, user_id, papel) values (l1, uc, 'caixa') on conflict do nothing;
  select id into a1 from public.armazens where loja_id = l1 order by nome limit 1;
  assert a1 is not null, 'armazem criado com a loja';

  -- T1 as duas funcoes ficam com search_path vazio
  assert (select proconfig from pg_proc where oid = 'public.registar_entrada_stock(uuid, numeric, numeric, numeric, date, uuid, text, text)'::regprocedure) @> array['search_path=""'], 'T1: registar_entrada_stock com search_path vazio';
  assert (select proconfig from pg_proc where oid = 'public.listar_mercadorias_gestao(uuid)'::regprocedure) @> array['search_path=""'], 'T1: listar_mercadorias_gestao com search_path vazio';

  -- T2 a funcao de trigger deixa de ser executavel por authenticated e anon
  assert not has_function_privilege('authenticated', 'public.bloquear_apagar_cliente_com_divida()', 'execute'), 'T2: authenticated sem execute no trigger';
  assert not has_function_privilege('anon', 'public.bloquear_apagar_cliente_com_divida()', 'execute'), 'T2: anon sem execute no trigger';

  -- T3 Dono regista entrada (produto novo e produto existente) e lista
  perform set_config('request.jwt.claims', json_build_object('sub', ud, 'role', 'authenticated')::text, true);
  set local role authenticated;
  perform public.registar_entrada_stock(a1, 5, 50, 100, null, null, 'Produto 1101', 'pcs');
  select id into p1 from public.produtos where loja_id = l1 and nome = 'Produto 1101';
  assert p1 is not null, 'T3: produto novo criado';
  perform public.registar_entrada_stock(a1, 3, 50, 100, null, p1, null, null);
  select quantidade into v_q from public.stock_armazem where produto_id = p1 and armazem_id = a1;
  assert v_q = 8, 'T3: stock somado (5 + 3)';
  select count(*) into n from public.listar_mercadorias_gestao(l1);
  assert n >= 1, 'T3: Dono lista mercadorias';
  reset role;

  -- T4 Caixa nao lista nem regista
  perform set_config('request.jwt.claims', json_build_object('sub', uc, 'role', 'authenticated')::text, true);
  set local role authenticated;
  begin
    perform * from public.listar_mercadorias_gestao(l1);
    raise exception 'FALHA: T4 Caixa nao lista';
  exception when others then
    if sqlerrm like 'FALHA%' then raise; end if;
    if sqlstate <> '42501' then raise exception 'FALHA: T4 sqlstate % em vez de 42501', sqlstate; end if;
  end;
  begin
    perform public.registar_entrada_stock(a1, 1, 50, 100, null, p1, null, null);
    raise exception 'FALHA: T4 Caixa nao regista';
  exception when others then
    if sqlerrm like 'FALHA%' then raise; end if;
    if sqlstate <> '42501' then raise exception 'FALHA: T4 sqlstate % em vez de 42501', sqlstate; end if;
  end;
  reset role;

  -- T5 outra loja nao regista no armazem alheio
  perform set_config('request.jwt.claims', json_build_object('sub', ux, 'role', 'authenticated')::text, true);
  set local role authenticated;
  begin
    perform public.registar_entrada_stock(a1, 1, 50, 100, null, p1, null, null);
    raise exception 'FALHA: T5 outra loja nao regista';
  exception when others then
    if sqlerrm like 'FALHA%' then raise; end if;
    if sqlstate <> '42501' then raise exception 'FALHA: T5 sqlstate % em vez de 42501', sqlstate; end if;
  end;
  reset role;

  -- T6 o trigger continua a bloquear apagar cliente com fiado
  insert into public.clientes (id, loja_id, nome) values (cl, l1, 'Cliente 1101');
  perform set_config('request.jwt.claims', json_build_object('sub', ud, 'role', 'authenticated')::text, true);
  set local role authenticated;
  perform public.confirmar_venda(l1,
    jsonb_build_array(jsonb_build_object('produto_id', p1, 'armazem_id', a1, 'quantidade', 1)),
    '[{"metodo":"fiado","valor":100}]'::jsonb, cl);
  reset role;
  begin
    delete from public.clientes where id = cl;
    raise exception 'FALHA: T6 cliente com fiado nao se apaga';
  exception when others then
    if sqlerrm like 'FALHA%' then raise; end if;
    if sqlerrm not like 'Nao se pode apagar um cliente com historico de fiado%' then
      raise exception 'FALHA: T6 mensagem inesperada: %', sqlerrm; end if;
  end;

  raise notice 'TESTE 1101 OK';
end $$;

rollback;
