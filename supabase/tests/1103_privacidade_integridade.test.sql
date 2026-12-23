-- Teste SQL da migracao 1103 (historico_fechos sem email para o Caixa, funcao antiga removida, chave composta no salario).
-- Corre numa transacao e termina em ROLLBACK. Usar so em base de testes ou branch Supabase.
begin;

do $$
declare
  ud uuid := gen_random_uuid(); uc uuid := gen_random_uuid(); ua uuid := gen_random_uuid();
  ux uuid := gen_random_uuid(); un uuid := gen_random_uuid();
  l1 uuid := gen_random_uuid(); l2 uuid := gen_random_uuid();
  f_id uuid; n integer; r record;
begin
  insert into auth.users (id, email, encrypted_password) values
    (ud, ud||'@teste.local', 'h-ud'), (uc, uc||'@teste.local', 'h-uc'), (ua, ua||'@teste.local', 'h-ua'),
    (ux, ux||'@teste.local', 'h-ux'), (un, un||'@teste.local', 'h-un');
  insert into public.lojas (id, nome, dono_id) values (l1, 'Teste 1103 A', ud), (l2, 'Teste 1103 B', ux);
  insert into public.membros (loja_id, user_id, papel) values (l1, uc, 'caixa'), (l1, ua, 'armazem');
  update public.funcionarios set nome = 'Maria Caixa 1103' where loja_id = l1 and user_id = uc;
  update public.funcionarios set nome = 'Joao Dono 1103' where loja_id = l1 and user_id = ud;

  insert into public.fecho_caixa (loja_id, data, sistema_dinheiro, contado, diferenca, fechado_por)
    values (l1, date '2026-12-01', 100, 100, 0, uc);
  insert into public.fecho_caixa (loja_id, data, sistema_dinheiro, contado, diferenca, fechado_por, reaberto_em, reaberto_por, motivo_reabertura)
    values (l1, date '2026-12-02', 200, 200, 0, uc, now(), ud, 'Teste 1103');

  -- T1 o Dono continua a ver os emails
  perform set_config('request.jwt.claims', json_build_object('sub', ud, 'role', 'authenticated')::text, true);
  set local role authenticated;
  select count(*) into n from public.historico_fechos(l1) h where h.fechado_por_email = uc||'@teste.local';
  assert n = 2, 'T1: Dono ve o email de quem fechou';
  select count(*) into n from public.historico_fechos(l1) h where h.reaberto_por_email = ud||'@teste.local';
  assert n = 1, 'T1: Dono ve o email de quem reabriu';
  reset role;

  -- T2 o Caixa ve nomes e nenhum email
  perform set_config('request.jwt.claims', json_build_object('sub', uc, 'role', 'authenticated')::text, true);
  set local role authenticated;
  select count(*) into n from public.historico_fechos(l1);
  assert n = 2, 'T2: Caixa continua a ver o historico';
  select count(*) into n from public.historico_fechos(l1) h where h.fechado_por_email = 'Maria Caixa 1103';
  assert n = 2, 'T2: Caixa ve o nome de quem fechou';
  select count(*) into n from public.historico_fechos(l1) h where h.reaberto_por_email = 'Joao Dono 1103';
  assert n = 1, 'T2: Caixa ve o nome de quem reabriu';
  select count(*) into n from public.historico_fechos(l1) h where coalesce(h.fechado_por_email,'') like '%@%' or coalesce(h.reaberto_por_email,'') like '%@%';
  assert n = 0, 'T2: Caixa nao ve nenhum email';
  reset role;

  -- T3 Armazem e outra loja continuam recusados
  perform set_config('request.jwt.claims', json_build_object('sub', ua, 'role', 'authenticated')::text, true);
  set local role authenticated;
  begin
    perform * from public.historico_fechos(l1);
    raise exception 'FALHA: T3 Armazem devia falhar';
  exception when others then
    if sqlerrm like 'FALHA%' then raise; end if;
    if sqlstate <> '42501' then raise exception 'FALHA: T3 Armazem sqlstate % em vez de 42501: %', sqlstate, sqlerrm; end if;
  end;
  reset role;
  perform set_config('request.jwt.claims', json_build_object('sub', ux, 'role', 'authenticated')::text, true);
  set local role authenticated;
  begin
    perform * from public.historico_fechos(l1);
    raise exception 'FALHA: T3 outra loja devia falhar';
  exception when others then
    if sqlerrm like 'FALHA%' then raise; end if;
    if sqlstate <> '42501' then raise exception 'FALHA: T3 outra loja sqlstate % em vez de 42501: %', sqlstate, sqlerrm; end if;
  end;
  reset role;

  -- T4 a versao antiga desapareceu e a nova mantem-se
  assert to_regprocedure('public.alterar_estado_funcionario(uuid, uuid, text)') is null, 'T4: versao de 3 argumentos removida';
  assert to_regprocedure('public.alterar_estado_funcionario(uuid, uuid, text, text)') is not null, 'T4: versao com motivo existe';
  assert has_function_privilege('authenticated', 'public.alterar_estado_funcionario(uuid, uuid, text, text)', 'execute'), 'T4: authenticated executa a versao com motivo';
  assert not has_function_privilege('anon', 'public.alterar_estado_funcionario(uuid, uuid, text, text)', 'execute'), 'T4: anon sem execute';

  -- T5 o salario so aceita a loja do funcionario
  select id into f_id from public.funcionarios where loja_id = l1 and user_id = uc;
  assert exists (select 1 from public.funcionarios_salario where funcionario_id = f_id and loja_id = l1), 'T5: salario na loja certa';
  begin
    update public.funcionarios_salario set loja_id = l2 where funcionario_id = f_id;
    raise exception 'FALHA: T5 salario noutra loja devia falhar';
  exception when others then
    if sqlerrm like 'FALHA%' then raise; end if;
    if sqlstate <> '23503' then raise exception 'FALHA: T5 salario noutra loja sqlstate % em vez de 23503: %', sqlstate, sqlerrm; end if;
  end;

  -- T6 o registo de funcionarios continua a funcionar e o salario fica na loja certa
  perform set_config('request.jwt.claims', json_build_object('sub', ud, 'role', 'authenticated')::text, true);
  set local role authenticated;
  f_id := public.registar_funcionario(l1, un, 'Func 1103', null::text, null::text, 'caixa', null::date, 1000, null::text, true);
  reset role;
  assert exists (select 1 from public.funcionarios_salario where funcionario_id = f_id and loja_id = l1 and salario_base = 1000), 'T6: salario criado na loja certa';

  raise notice 'TESTE 1103 OK';
end $$;

rollback;
