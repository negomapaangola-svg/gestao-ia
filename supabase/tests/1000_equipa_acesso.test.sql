-- Teste SQL da Sessao N (equipa e acesso), casos T1 a T10 e T11. Reescrito em 2026-12-21: NAO e o ensaio original da producao.
-- Actualizado em 2026-12-23 (migracao 1106): T8 exige que o suspenso ja nao leia a propria ficha nem o salario; o estado e o motivo vem de dados_acesso_bloqueado().
-- Corre numa transacao e termina em ROLLBACK. Usar so em base de testes ou branch Supabase.
begin;

do $$
declare
  ud uuid := gen_random_uuid(); uc uuid := gen_random_uuid(); ux uuid := gen_random_uuid(); u2 uuid := gen_random_uuid();
  l1 uuid := gen_random_uuid(); l2 uuid := gen_random_uuid();
  fd uuid; fc uuid; fn uuid; n integer; v_estado text; v_motivo text; v_flag boolean; v_papel text; v_membro boolean;
begin
  insert into auth.users (id, email) values (ud, ud||'@teste.local'), (uc, uc||'@teste.local'), (ux, ux||'@teste.local'), (u2, u2||'@teste.local');
  insert into public.lojas (id, nome, dono_id) values (l1, 'Teste N1', ud), (l2, 'Teste N2', ux);
  insert into public.membros (loja_id, user_id, papel) values (l1, uc, 'caixa') on conflict do nothing;
  select id into fd from public.funcionarios where loja_id = l1 and user_id = ud;
  select id into fc from public.funcionarios where loja_id = l1 and user_id = uc;
  assert fd is not null and fc is not null, 'funcionarios criados pelo trigger de membros';
  update public.funcionarios_salario set salario_base = 500000 where funcionario_id = fd;
  update public.funcionarios_salario set salario_base = 100000 where funcionario_id = fc;

  -- T1 Dono ve a equipa
  perform set_config('request.jwt.claims', json_build_object('sub', ud, 'role', 'authenticated')::text, true);
  set local role authenticated;
  select count(*) into n from public.funcionarios where loja_id = l1;
  assert n = 2, 'T1: Dono ve os 2 funcionarios';
  -- T3 Dono ve todos os salarios
  select count(*) into n from public.funcionarios_salario where loja_id = l1;
  assert n = 2, 'T3: Dono ve os 2 salarios';
  reset role;

  -- T2 Caixa ve so o proprio perfil; T3 so o proprio salario
  perform set_config('request.jwt.claims', json_build_object('sub', uc, 'role', 'authenticated')::text, true);
  set local role authenticated;
  select count(*) into n from public.funcionarios where loja_id = l1;
  assert n = 1, 'T2: Caixa ve 1 funcionario';
  select count(*) into n from public.funcionarios where loja_id = l1 and user_id = uc;
  assert n = 1, 'T2: o que o Caixa ve e o proprio';
  select count(*) into n from public.funcionarios_salario where loja_id = l1;
  assert n = 1, 'T3: Caixa ve so o seu salario';
  select count(*) into n from public.funcionarios_salario where funcionario_id = fd;
  assert n = 0, 'T3: Caixa nunca ve o salario do Dono';

  -- T5 Caixa nao regista funcionarios
  begin
    perform public.registar_funcionario(l1, null, 'Novo', null, null, 'caixa', null, 1000, 'dia_todo', false);
    raise exception 'FALHA: T5 Caixa nao deve registar';
  exception when others then
    if sqlerrm like 'FALHA%' then raise; end if;
    if sqlstate <> '42501' then raise exception 'FALHA: T5 sqlstate % em vez de 42501', sqlstate; end if;
  end;
  reset role;

  -- T4 isolamento por loja
  perform set_config('request.jwt.claims', json_build_object('sub', ux, 'role', 'authenticated')::text, true);
  set local role authenticated;
  select count(*) into n from public.funcionarios where loja_id = l1;
  assert n = 0, 'T4: outra loja nao ve funcionarios';
  select count(*) into n from public.funcionarios_salario where loja_id = l1;
  assert n = 0, 'T4: outra loja nao ve salarios';
  begin
    perform public.registar_funcionario(l1, null, 'Intruso', null, null, 'caixa', null, 1000, 'dia_todo', false);
    raise exception 'FALHA: T4 outra loja nao deve registar';
  exception when others then
    if sqlerrm like 'FALHA%' then raise; end if;
    if sqlstate <> '42501' then raise exception 'FALHA: T4 sqlstate % em vez de 42501', sqlstate; end if;
  end;
  reset role;

  -- T6 funcionario sem acesso: Dono regista, so o Dono ve o salario
  perform set_config('request.jwt.claims', json_build_object('sub', ud, 'role', 'authenticated')::text, true);
  set local role authenticated;
  fn := public.registar_funcionario(l1, null, 'Sem Acesso', null, 'Ajudante', 'caixa', null, 75000, 'manha', false);
  assert fn is not null, 'T6: Dono regista funcionario sem acesso';
  select count(*) into n from public.funcionarios_salario where funcionario_id = fn;
  assert n = 1, 'T6: Dono ve o salario do funcionario sem acesso';
  reset role;
  perform set_config('request.jwt.claims', json_build_object('sub', uc, 'role', 'authenticated')::text, true);
  set local role authenticated;
  select count(*) into n from public.funcionarios_salario where funcionario_id = fn;
  assert n = 0, 'T6: Caixa nao ve o salario do funcionario sem acesso';
  reset role;

  -- T7 nunca se apaga funcionario nem membro (nem como superutilizador)
  begin
    delete from public.funcionarios where id = fn;
    raise exception 'FALHA: T7 funcionario nao se apaga';
  exception when others then
    if sqlerrm like 'FALHA%' then raise; end if;
    if sqlstate <> '42501' then raise exception 'FALHA: T7 sqlstate % em vez de 42501', sqlstate; end if;
  end;
  begin
    delete from public.membros where loja_id = l1 and user_id = uc;
    raise exception 'FALHA: T7 membro nao se apaga';
  exception when others then
    if sqlerrm like 'FALHA%' then raise; end if;
    if sqlstate <> '42501' then raise exception 'FALHA: T7 sqlstate % em vez de 42501', sqlstate; end if;
  end;

  -- T10 Dono nao se suspende, nao muda de papel, nao ha segundo Dono
  perform set_config('request.jwt.claims', json_build_object('sub', ud, 'role', 'authenticated')::text, true);
  set local role authenticated;
  begin
    perform public.alterar_estado_funcionario(l1, fd, 'suspenso', 'tentativa');
    raise exception 'FALHA: T10 Dono nao se suspende';
  exception when others then
    if sqlerrm like 'FALHA%' then raise; end if;
    if sqlstate <> '22023' then raise exception 'FALHA: T10 sqlstate % em vez de 22023', sqlstate; end if;
  end;
  reset role;
  begin
    update public.membros set papel = 'caixa' where loja_id = l1 and user_id = ud;
    raise exception 'FALHA: T10 papel do Dono nao muda';
  exception when others then
    if sqlerrm like 'FALHA%' then raise; end if;
    if sqlstate <> '23514' then raise exception 'FALHA: T10 sqlstate % em vez de 23514', sqlstate; end if;
  end;
  begin
    insert into public.membros (loja_id, user_id, papel) values (l1, u2, 'dono');
    raise exception 'FALHA: T10 segundo Dono recusado';
  exception when others then
    if sqlerrm like 'FALHA%' then raise; end if;
    if sqlstate <> '23514' then raise exception 'FALHA: T10 sqlstate % em vez de 23514', sqlstate; end if;
  end;

  -- T11 concluir_troca_palavra_passe limpa so a marca de quem chama, e so se a senha mudou
  update auth.users set encrypted_password = 'provisoria' where id in (uc, ud);
  update public.funcionarios set trocar_palavra_passe = true where id in (fc, fd);
  insert into public.funcionarios_senha_provisoria (user_id, hash) values (uc, 'provisoria'), (ud, 'provisoria')
    on conflict (user_id) do update set hash = excluded.hash;
  perform set_config('request.jwt.claims', json_build_object('sub', uc, 'role', 'authenticated')::text, true);
  set local role authenticated;
  begin
    perform public.concluir_troca_palavra_passe();
    raise exception 'FALHA: T11 senha por mudar deve ser recusada';
  exception when others then
    if sqlerrm like 'FALHA%' then raise; end if;
    if sqlstate <> '22023' then raise exception 'FALHA: T11 sqlstate % em vez de 22023', sqlstate; end if;
  end;
  begin
    perform count(*) from public.funcionarios_senha_provisoria;
    raise exception 'FALHA: T11 authenticated nao le a tabela do hash';
  exception when others then
    if sqlerrm like 'FALHA%' then raise; end if;
    if sqlstate <> '42501' then raise exception 'FALHA: T11 sqlstate % em vez de 42501', sqlstate; end if;
  end;
  reset role;
  select trocar_palavra_passe into v_flag from public.funcionarios where id = fc;
  assert v_flag = true, 'T11: a marca do Caixa mantem-se sem mudar a senha';
  update auth.users set encrypted_password = 'nova' where id = uc;
  perform set_config('request.jwt.claims', json_build_object('sub', uc, 'role', 'authenticated')::text, true);
  set local role authenticated;
  perform public.concluir_troca_palavra_passe();
  reset role;
  select trocar_palavra_passe into v_flag from public.funcionarios where id = fc;
  assert v_flag = false, 'T11: a marca do Caixa foi limpa depois de mudar a senha';
  select trocar_palavra_passe into v_flag from public.funcionarios where id = fd;
  assert v_flag = true, 'T11: a marca do Dono nao mudou';
  select count(*) into n from public.funcionarios_senha_provisoria where user_id = uc;
  assert n = 0, 'T11: o hash do Caixa foi apagado';

  -- T8 suspensao imediata e reativacao
  perform set_config('request.jwt.claims', json_build_object('sub', ud, 'role', 'authenticated')::text, true);
  set local role authenticated;
  perform public.alterar_estado_funcionario(l1, fc, 'suspenso', 'Teste de suspensao');
  reset role;
  perform set_config('request.jwt.claims', json_build_object('sub', uc, 'role', 'authenticated')::text, true);
  set local role authenticated;
  v_papel := public.papel_na_loja(l1);
  v_membro := public.e_membro(l1);
  assert v_papel is null, 'T8: suspenso fica sem papel';
  assert v_membro = false, 'T8: suspenso nao e membro';
  select count(*) into n from public.membros where loja_id = l1;
  assert n = 0, 'T8: suspenso nao ve membros';
  select count(*) into n from public.funcionarios where id = fc;
  assert n = 0, 'T8: suspenso ja nao le a propria ficha (1106)';
  select count(*) into n from public.funcionarios_salario where funcionario_id = fc;
  assert n = 0, 'T8: suspenso ja nao le o proprio salario (1106)';
  select estado, motivo into v_estado, v_motivo from public.dados_acesso_bloqueado();
  assert v_estado = 'suspenso', 'T8: suspenso ve o estado por dados_acesso_bloqueado';
  assert v_motivo = 'Teste de suspensao', 'T8: suspenso ve o motivo completo por dados_acesso_bloqueado';
  reset role;
  perform set_config('request.jwt.claims', json_build_object('sub', ud, 'role', 'authenticated')::text, true);
  set local role authenticated;
  perform public.alterar_estado_funcionario(l1, fc, 'ativo', null);
  reset role;
  perform set_config('request.jwt.claims', json_build_object('sub', uc, 'role', 'authenticated')::text, true);
  set local role authenticated;
  assert public.papel_na_loja(l1) = 'caixa', 'T8: reativado volta a ser Caixa';
  assert public.e_membro(l1), 'T8: reativado volta a ser membro';
  select count(*) into n from public.funcionarios where id = fc;
  assert n = 1, 'T8: reativado volta a ler a propria ficha';
  reset role;

  -- T9 desligado nao volta
  perform set_config('request.jwt.claims', json_build_object('sub', ud, 'role', 'authenticated')::text, true);
  set local role authenticated;
  perform public.alterar_estado_funcionario(l1, fc, 'desligado', 'Teste de desligamento');
  begin
    perform public.alterar_estado_funcionario(l1, fc, 'ativo', null);
    raise exception 'FALHA: T9 desligado nao volta';
  exception when others then
    if sqlerrm like 'FALHA%' then raise; end if;
    if sqlstate <> '22023' then raise exception 'FALHA: T9 sqlstate % em vez de 22023', sqlstate; end if;
  end;
  reset role;

  raise notice 'TESTE 1000 OK';
end $$;

rollback;
