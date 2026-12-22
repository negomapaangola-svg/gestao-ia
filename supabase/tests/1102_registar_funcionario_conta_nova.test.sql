-- Teste SQL da migracao 1102 (registar_funcionario so aceita contas novas).
-- Corre numa transacao e termina em ROLLBACK. Usar so em base de testes ou branch Supabase.
begin;

do $$
declare
  ud uuid := gen_random_uuid(); uc uuid := gen_random_uuid(); ux uuid := gen_random_uuid();
  un uuid := gen_random_uuid(); un2 uuid := gen_random_uuid();
  l1 uuid := gen_random_uuid(); l2 uuid := gen_random_uuid();
  f_id uuid; v_flag boolean; n integer;
begin
  insert into auth.users (id, email, encrypted_password) values
    (ud, ud||'@teste.local', 'h-ud'), (uc, uc||'@teste.local', 'h-uc'), (ux, ux||'@teste.local', 'h-ux'),
    (un, un||'@teste.local', 'h-un'), (un2, un2||'@teste.local', 'h-un2');
  insert into public.lojas (id, nome, dono_id) values (l1, 'Teste 1102 A', ud), (l2, 'Teste 1102 B', ux);
  insert into public.membros (loja_id, user_id, papel) values (l1, uc, 'caixa') on conflict do nothing;

  -- T1 permissoes e search_path mantidos
  assert (select proconfig from pg_proc where oid = 'public.registar_funcionario(uuid, uuid, text, text, text, text, date, numeric, text, boolean)'::regprocedure) @> array['search_path=""'], 'T1: search_path vazio';
  assert has_function_privilege('authenticated', 'public.registar_funcionario(uuid, uuid, text, text, text, text, date, numeric, text, boolean)', 'execute'), 'T1: authenticated executa';
  assert not has_function_privilege('anon', 'public.registar_funcionario(uuid, uuid, text, text, text, text, date, numeric, text, boolean)', 'execute'), 'T1: anon sem execute';

  -- T2 Dono da loja 1 regista uma conta nova
  perform set_config('request.jwt.claims', json_build_object('sub', ud, 'role', 'authenticated')::text, true);
  set local role authenticated;
  f_id := public.registar_funcionario(l1, un, 'Func 1102', null::text, null::text, 'caixa', null::date, 1000, null::text, true);
  reset role;
  assert f_id is not null, 'T2: funcionario criado';
  select trocar_palavra_passe into v_flag from public.funcionarios where id = f_id;
  assert v_flag is true, 'T2: troca de palavra-passe marcada';
  assert exists (select 1 from public.funcionarios_senha_provisoria where user_id = un), 'T2: hash provisorio guardado';

  perform set_config('request.jwt.claims', json_build_object('sub', ud, 'role', 'authenticated')::text, true);
  set local role authenticated;

  begin
    perform public.registar_funcionario(l1, ux, 'Func 1102', null::text, null::text, 'caixa', null::date, 1000, null::text, true);
    raise exception 'FALHA: T3 conta de outra loja devia falhar';
  exception when others then
    if sqlerrm like 'FALHA%' then raise; end if;
    if sqlstate <> '22023' then raise exception 'FALHA: T3 conta de outra loja sqlstate % em vez de 22023: %', sqlstate, sqlerrm; end if;
  end;
  begin
    perform public.registar_funcionario(l1, ud, 'Func 1102', null::text, null::text, 'caixa', null::date, 1000, null::text, true);
    raise exception 'FALHA: T4 o proprio Dono devia falhar';
  exception when others then
    if sqlerrm like 'FALHA%' then raise; end if;
    if sqlstate <> '22023' then raise exception 'FALHA: T4 o proprio Dono sqlstate % em vez de 22023: %', sqlstate, sqlerrm; end if;
  end;
  begin
    perform public.registar_funcionario(l1, un, 'Func 1102', null::text, null::text, 'armazem', null::date, 1000, null::text, true);
    raise exception 'FALHA: T5 conta ja registada na mesma loja devia falhar';
  exception when others then
    if sqlerrm like 'FALHA%' then raise; end if;
    if sqlstate <> '22023' then raise exception 'FALHA: T5 conta ja registada na mesma loja sqlstate % em vez de 22023: %', sqlstate, sqlerrm; end if;
  end;
  begin
    perform public.registar_funcionario(l1, un2, 'Func 1102', null::text, null::text, 'dono', null::date, 1000, null::text, true);
    raise exception 'FALHA: T6 papel invalido devia falhar';
  exception when others then
    if sqlerrm like 'FALHA%' then raise; end if;
    if sqlstate <> '22023' then raise exception 'FALHA: T6 papel invalido sqlstate % em vez de 22023: %', sqlstate, sqlerrm; end if;
  end;

  -- T7 funcionario sem acesso continua a registar-se
  f_id := public.registar_funcionario(l1, null, 'Sem conta 1102', null::text, null::text, 'armazem', null::date, 500, null::text, false);
  reset role;
  assert f_id is not null, 'T7: funcionario sem acesso criado';
  assert (select tem_acesso from public.funcionarios where id = f_id) is false, 'T7: tem_acesso falso';

  -- T8 as tentativas recusadas nao mexeram na conta alheia
  select count(*) into n from public.membros where user_id = ux;
  assert n = 1, 'T8: conta de outra loja sem membro novo';
  select trocar_palavra_passe into v_flag from public.funcionarios where loja_id = l2 and user_id = ux;
  assert v_flag is not true, 'T8: conta de outra loja sem troca forcada';
  assert not exists (select 1 from public.funcionarios_senha_provisoria where user_id = ux), 'T8: sem hash provisorio alheio';
  assert not exists (select 1 from public.funcionarios where loja_id = l1 and user_id = ux), 'T8: sem ficha alheia na loja 1';

  -- T9 Caixa nao regista
  perform set_config('request.jwt.claims', json_build_object('sub', uc, 'role', 'authenticated')::text, true);
  set local role authenticated;
  begin
    perform public.registar_funcionario(l1, un2, 'Func 1102', null::text, null::text, 'caixa', null::date, 1000, null::text, true);
    raise exception 'FALHA: T9 Caixa devia falhar';
  exception when others then
    if sqlerrm like 'FALHA%' then raise; end if;
    if sqlstate <> '42501' then raise exception 'FALHA: T9 Caixa sqlstate % em vez de 42501: %', sqlstate, sqlerrm; end if;
  end;
  reset role;

  raise notice 'TESTE 1102 OK';
end $$;

rollback;
