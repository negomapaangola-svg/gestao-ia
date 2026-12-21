-- Teste de regressao da migracao 1004 (auditoria da equipa). Executar so numa base de testes.
begin;
set local plpgsql.check_asserts = on;

do $$
declare
  dono uuid := gen_random_uuid(); caixa uuid := gen_random_uuid(); outro uuid := gen_random_uuid();
  loja uuid := gen_random_uuid(); loja2 uuid := gen_random_uuid();
  ficha uuid; ficha_dono uuid; n integer; antes_n integer;
begin
  insert into auth.users (id, email) values (dono, dono||'@teste.local'), (caixa, caixa||'@teste.local'), (outro, outro||'@teste.local');
  insert into public.lojas (id, nome, dono_id) values (loja, 'Teste auditoria', dono), (loja2, 'Outra loja', outro);
  insert into public.membros (loja_id, user_id, papel) values (loja, caixa, 'caixa');
  select id into strict ficha from public.funcionarios where loja_id = loja and user_id = caixa;
  update public.funcionarios set nome = 'Dono teste' where loja_id = loja and user_id = dono returning id into ficha_dono;
  update public.funcionarios set criado_em = criado_em - interval '1 hour';
  set constraints all immediate;

  assert (select count(*) from public.funcionarios_auditoria where loja_id = loja and acao = 'registo') = 2, 'Registo do Dono e do Caixa';
  assert not exists (select 1 from public.funcionarios_auditoria where loja_id = loja and acao <> 'registo'), 'Criacao na mesma transacao nao gera edicoes';

  perform set_config('request.jwt.claims', json_build_object('sub', dono, 'role', 'authenticated')::text, true);
  update public.funcionarios set nome = 'Caixa Novo', telefone = '911000000' where id = ficha;
  assert (select count(*) from public.funcionarios_auditoria where funcionario_id = ficha and acao = 'edicao') = 1, 'Uma edicao registada';
  assert exists (select 1 from public.funcionarios_auditoria where funcionario_id = ficha and acao = 'edicao' and depois->>'nome' = 'Caixa Novo' and depois->>'telefone' = '911000000' and not (depois ? 'turno') and feito_por = dono), 'Edicao so com os campos alterados e o autor';

  select count(*) into antes_n from public.funcionarios_auditoria where loja_id = loja;
  update public.funcionarios set nome = nome where id = ficha;
  update public.funcionarios set trocar_palavra_passe = true where id = ficha;
  assert (select count(*) from public.funcionarios_auditoria where loja_id = loja) = antes_n, 'Sem alteracao real nao ha registo';

  set local role authenticated;
  perform public.alterar_estado_funcionario(loja, ficha, 'suspenso', 'Falta grave');
  reset role;
  assert exists (select 1 from public.funcionarios_auditoria where funcionario_id = ficha and acao = 'estado' and antes->>'estado' = 'ativo' and depois->>'estado' = 'suspenso' and motivo = 'Falta grave' and feito_por = dono), 'Mudanca de estado com motivo e autor';

  update public.membros set papel = 'armazem' where loja_id = loja and user_id = caixa;
  assert exists (select 1 from public.funcionarios_auditoria where funcionario_id = ficha and acao = 'papel' and antes->>'papel' = 'caixa' and depois->>'papel' = 'armazem'), 'Mudanca de papel';

  update public.funcionarios_salario set salario_base = 50000 where funcionario_id = ficha;
  assert exists (select 1 from public.funcionarios_auditoria where funcionario_id = ficha and acao = 'salario' and antes->>'salario_base' = '0' and depois->>'salario_base' = '50000'), 'Alteracao de salario';

  set local role authenticated;
  assert (select count(*) from public.funcionarios_auditoria where loja_id = loja) >= 6, 'Dono le o historico da loja';
  assert (select count(*) from public.historico_funcionario(loja, ficha)) = 5, 'Historico do funcionario via funcao: registo, edicao, estado, papel e salario';
  assert (select feito_por_nome from public.historico_funcionario(loja, ficha) where acao = 'estado') = 'Dono teste', 'Nome de quem fez a alteracao';
  assert (select count(*) from public.historico_funcionario(loja, ficha, 2)) = 2, 'Limite respeitado';
  begin
    insert into public.funcionarios_auditoria (loja_id, funcionario_id, acao) values (loja, ficha, 'edicao');
    assert false, 'Escrita direta deve falhar';
  exception when insufficient_privilege then null;
  end;
  reset role;

  perform set_config('request.jwt.claims', json_build_object('sub', caixa, 'role', 'authenticated')::text, true);
  set local role authenticated;
  assert not exists (select 1 from public.funcionarios_auditoria), 'Caixa nao le a auditoria';
  begin
    perform public.historico_funcionario(loja, ficha);
    assert false, 'Caixa nao pode pedir o historico';
  exception when insufficient_privilege then null;
  end;
  reset role;

  perform set_config('request.jwt.claims', json_build_object('sub', outro, 'role', 'authenticated')::text, true);
  set local role authenticated;
  assert not exists (select 1 from public.funcionarios_auditoria where loja_id = loja), 'Dono de outra loja nao ve esta auditoria';
  begin
    perform public.historico_funcionario(loja, ficha);
    assert false, 'Outra loja nao pode pedir o historico';
  exception when insufficient_privilege then null;
  end;
  reset role;

  begin
    update public.funcionarios_auditoria set motivo = 'alterado' where loja_id = loja;
    assert false, 'Update deve falhar';
  exception when insufficient_privilege then null;
  end;
  begin
    delete from public.funcionarios_auditoria where loja_id = loja;
    assert false, 'Delete deve falhar';
  exception when insufficient_privilege then null;
  end;
  begin
    truncate public.funcionarios_auditoria;
    assert false, 'Truncate deve falhar';
  exception when insufficient_privilege then null;
  end;
end $$;

rollback;
