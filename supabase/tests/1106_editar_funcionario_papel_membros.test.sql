-- Teste SQL da migracao 1106 (editar_funcionario sincroniza membros.papel).
-- Corre numa transacao e termina em ROLLBACK. Usar so em base de testes ou branch Supabase.
begin;

do $$
declare
  ud uuid := gen_random_uuid(); uc uuid := gen_random_uuid();
  l1 uuid := gen_random_uuid();
  f_conta uuid; f_sem uuid; f_dono uuid; n integer; p text;
begin
  insert into auth.users (id, email, encrypted_password) values
    (ud, ud||'@teste.local', 'h-ud'), (uc, uc||'@teste.local', 'h-uc');
  insert into public.lojas (id, nome, dono_id) values (l1, 'Teste 1106', ud);
  insert into public.membros (loja_id, user_id, papel) values (l1, uc, 'caixa');
  select id into f_conta from public.funcionarios where loja_id = l1 and user_id = uc;
  select id into f_dono from public.funcionarios where loja_id = l1 and user_id = ud;

  -- T1 o Dono muda o papel: ficha, membros e papel_na_loja ficam iguais
  perform set_config('request.jwt.claims', json_build_object('sub', ud, 'role', 'authenticated')::text, true);
  set local role authenticated;
  perform public.editar_funcionario(l1, f_conta, null::text, null::text, null::text, 'armazem', null::date, null::numeric, null::text);
  reset role;
  assert (select papel from public.funcionarios where id = f_conta) = 'armazem', 'T1: ficha com papel novo';
  assert (select papel from public.membros where loja_id = l1 and user_id = uc) = 'armazem', 'T1: membros com papel novo';
  perform set_config('request.jwt.claims', json_build_object('sub', uc, 'role', 'authenticated')::text, true);
  set local role authenticated;
  p := public.papel_na_loja(l1);
  reset role;
  assert p = 'armazem', 'T1: papel_na_loja devolve o papel novo';

  -- T2 funcionario sem conta: muda a ficha e nao cria membro
  perform set_config('request.jwt.claims', json_build_object('sub', ud, 'role', 'authenticated')::text, true);
  set local role authenticated;
  f_sem := public.registar_funcionario(l1, null::uuid, 'Sem conta 1106', null::text, null::text, 'caixa', null::date, 0, null::text, false);
  select count(*) into n from public.membros where loja_id = l1;
  perform public.editar_funcionario(l1, f_sem, null::text, null::text, null::text, 'armazem', null::date, null::numeric, null::text);
  reset role;
  assert (select papel from public.funcionarios where id = f_sem) = 'armazem', 'T2: ficha sem conta com papel novo';
  assert (select count(*) from public.membros where loja_id = l1) = n, 'T2: nenhum membro criado';

  -- T3 o papel do Dono nao muda
  perform set_config('request.jwt.claims', json_build_object('sub', ud, 'role', 'authenticated')::text, true);
  set local role authenticated;
  begin
    perform public.editar_funcionario(l1, f_dono, null::text, null::text, null::text, 'caixa', null::date, null::numeric, null::text);
    raise exception 'FALHA: T3 devia falhar';
  exception when others then
    if sqlerrm like 'FALHA%' then raise; end if;
    if sqlstate <> '22023' then raise exception 'FALHA: T3 sqlstate % em vez de 22023: %', sqlstate, sqlerrm; end if;
  end;

  -- T4 papel invalido recusado e nada muda
  begin
    perform public.editar_funcionario(l1, f_conta, null::text, null::text, null::text, 'dono', null::date, null::numeric, null::text);
    raise exception 'FALHA: T4 devia falhar';
  exception when others then
    if sqlerrm like 'FALHA%' then raise; end if;
    if sqlstate <> '22023' then raise exception 'FALHA: T4 sqlstate % em vez de 22023: %', sqlstate, sqlerrm; end if;
  end;
  reset role;
  assert (select papel from public.membros where loja_id = l1 and user_id = uc) = 'armazem', 'T4: membros inalterado';

  -- T5 o Caixa nao pode editar
  update public.membros set papel = 'caixa' where loja_id = l1 and user_id = uc;
  perform set_config('request.jwt.claims', json_build_object('sub', uc, 'role', 'authenticated')::text, true);
  set local role authenticated;
  begin
    perform public.editar_funcionario(l1, f_conta, null::text, null::text, null::text, 'armazem', null::date, null::numeric, null::text);
    raise exception 'FALHA: T5 devia falhar';
  exception when others then
    if sqlerrm like 'FALHA%' then raise; end if;
    if sqlstate <> '42501' then raise exception 'FALHA: T5 sqlstate % em vez de 42501: %', sqlstate, sqlerrm; end if;
  end;
  reset role;

  raise notice 'TESTE 1106 OK';
end $$;

rollback;
