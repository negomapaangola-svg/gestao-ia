-- Teste de regressao da migracao 1005 (turnos, tolerancia, entradas e historico). Executar so numa base de testes.
-- As horas dos turnos partem da hora atual de Luanda, por isso o teste nao depende da hora a que corre.
-- Desde a 1006 o Dono nao marca entrada: o teste confirma que e recusado.
begin;
set local plpgsql.check_asserts = on;

do $$
declare
  dono uuid := gen_random_uuid(); caixa uuid := gen_random_uuid(); u3 uuid := gen_random_uuid(); u4 uuid := gen_random_uuid(); outro uuid := gen_random_uuid();
  loja uuid := gen_random_uuid(); loja2 uuid := gen_random_uuid();
  ficha uuid; ficha_dono uuid; ficha3 uuid; ficha4 uuid;
  t1 uuid; t2 uuid; t3 uuid; t4 uuid;
  agora timestamp := now() at time zone 'Africa/Luanda';
  ini1 time := (agora - interval '10 minutes')::time; fim1 time := (agora + interval '2 hours')::time;
  ini3 time := (agora + interval '3 hours')::time; fim3 time := (agora + interval '4 hours')::time;
  r public.funcionarios_entradas; v_dia date;
begin
  insert into auth.users (id, email) values (dono, dono||'@teste.local'), (caixa, caixa||'@teste.local'), (u3, u3||'@teste.local'), (u4, u4||'@teste.local'), (outro, outro||'@teste.local');
  insert into public.lojas (id, nome, dono_id) values (loja, 'Teste turnos', dono), (loja2, 'Outra loja', outro);
  insert into public.membros (loja_id, user_id, papel) values (loja, caixa, 'caixa'), (loja, u3, 'armazem'), (loja, u4, 'armazem');
  select id into strict ficha from public.funcionarios where loja_id = loja and user_id = caixa;
  select id into strict ficha3 from public.funcionarios where loja_id = loja and user_id = u3;
  select id into strict ficha4 from public.funcionarios where loja_id = loja and user_id = u4;
  update public.funcionarios set nome = 'Dono teste' where loja_id = loja and user_id = dono returning id into ficha_dono;
  update public.funcionarios set criado_em = criado_em - interval '1 hour';
  set constraints all immediate;

  -- Dono configura turnos e tolerancia.
  perform set_config('request.jwt.claims', json_build_object('sub', dono, 'role', 'authenticated')::text, true);
  set local role authenticated;
  t1 := public.guardar_turno(loja, null, 'Manha', ini1, fim1, true);
  t2 := public.guardar_turno(loja, null, 'Tarde', (agora - interval '3 minutes')::time, (agora + interval '2 hours')::time, true);
  t3 := public.guardar_turno(loja, null, 'Futuro', ini3, fim3, true);
  t4 := public.guardar_turno(loja, null, 'Noite', (agora - interval '2 hours')::time, (agora - interval '3 hours')::time, true);
  perform public.guardar_tolerancia(loja, 5);
  perform public.guardar_tolerancia(loja, 5);
  perform public.atribuir_turno(loja, ficha, t1);
  perform public.atribuir_turno(loja, ficha_dono, t2);
  perform public.atribuir_turno(loja, ficha3, t3);
  perform public.atribuir_turno(loja, ficha4, t4);
  begin
    perform public.guardar_turno(loja, null, 'Invalido', time '08:00', time '08:00', true);
    assert false, 'Turno com inicio igual ao fim deve falhar';
  exception when invalid_parameter_value then null;
  end;
  begin
    perform public.guardar_tolerancia(loja, 500);
    assert false, 'Tolerancia acima de 120 deve falhar';
  exception when invalid_parameter_value then null;
  end;
  reset role;

  assert (select count(*) from public.turnos where loja_id = loja) = 4, 'Quatro turnos criados';
  assert (select count(*) from public.funcionarios_auditoria where loja_id = loja and acao = 'turno' and funcionario_id is null and antes is null) = 4, 'Criacao de turnos auditada sem funcionario';
  assert exists (select 1 from public.funcionarios_auditoria where loja_id = loja and acao = 'tolerancia' and antes->>'tolerancia_min' = '0' and depois->>'tolerancia_min' = '5' and feito_por = dono), 'Tolerancia auditada com o autor';
  assert (select count(*) from public.funcionarios_auditoria where loja_id = loja and acao = 'tolerancia') = 1, 'Repetir a mesma tolerancia nao regista';
  assert (select turno_id from public.funcionarios where id = ficha) = t1 and (select turno from public.funcionarios where id = ficha) = 'dia_todo', 'Turno atribuido; o texto antigo fica intacto';

  -- Caixa marca a propria entrada: 10 minutos depois do inicio, com 5 de tolerancia.
  perform set_config('request.jwt.claims', json_build_object('sub', caixa, 'role', 'authenticated')::text, true);
  set local role authenticated;
  assert (select turno_nome from public.meu_turno(loja)) = 'Manha' and not (select entrada_marcada from public.meu_turno(loja)), 'Caixa ve o turno e ainda nao marcou';
  r := public.marcar_entrada(loja);
  assert r.atraso_min = 5 and not r.fora_do_turno, 'Atraso de 5 minutos depois da tolerancia';
  assert (select entrada_marcada from public.meu_turno(loja)), 'Entrada ja marcada';
  begin
    perform public.marcar_entrada(loja);
    assert false, 'Segunda entrada no mesmo turno e dia deve falhar';
  exception when unique_violation then null;
  end;
  assert not exists (select 1 from public.turnos), 'Caixa nao le a configuracao de turnos';
  begin
    perform public.guardar_turno(loja, null, 'Intruso', ini1, fim1, true);
    assert false, 'Caixa nao cria turnos';
  exception when insufficient_privilege then null;
  end;
  begin
    perform public.guardar_tolerancia(loja, 30);
    assert false, 'Caixa nao altera a tolerancia';
  exception when insufficient_privilege then null;
  end;
  begin
    perform public.atribuir_turno(loja, ficha, t2);
    assert false, 'Caixa nao atribui turnos';
  exception when insufficient_privilege then null;
  end;
  begin
    perform public.atrasos_funcionarios(loja, current_date);
    assert false, 'Caixa nao ve atrasos';
  exception when insufficient_privilege then null;
  end;
  begin
    perform public.historico_turnos(loja);
    assert false, 'Caixa nao ve o historico de turnos';
  exception when insufficient_privilege then null;
  end;
  reset role;
  select dia_turno into strict v_dia from public.funcionarios_entradas where funcionario_id = ficha;

  -- Dono nao marca entrada (regra da 1006): recusado com a mensagem certa.
  perform set_config('request.jwt.claims', json_build_object('sub', dono, 'role', 'authenticated')::text, true);
  set local role authenticated;
  begin
    perform public.marcar_entrada(loja);
    assert false, 'Dono nao marca entrada';
  exception when others then
    assert sqlerrm = 'O Dono nao marca entrada', 'Dono recusado com a mensagem certa';
  end;
  reset role;

  -- Entrada antes do turno comeca: aceite e registada como fora do turno.
  perform set_config('request.jwt.claims', json_build_object('sub', u3, 'role', 'authenticated')::text, true);
  set local role authenticated;
  r := public.marcar_entrada(loja);
  assert r.fora_do_turno and r.atraso_min = 0, 'Entrada fora do turno e aceite sem atraso';
  reset role;

  -- Turno que passa a meia-noite: chegou 2 horas depois do inicio, em qualquer hora do dia.
  perform set_config('request.jwt.claims', json_build_object('sub', u4, 'role', 'authenticated')::text, true);
  set local role authenticated;
  r := public.marcar_entrada(loja);
  assert r.atraso_min = 115 and not r.fora_do_turno, 'Turno noturno: atraso de 120 menos 5 de tolerancia';
  assert r.dia_turno between agora::date - 1 and agora::date, 'Dia do turno e o dia em que comeca';
  reset role;

  -- Dono le os atrasos do dia.
  perform set_config('request.jwt.claims', json_build_object('sub', dono, 'role', 'authenticated')::text, true);
  set local role authenticated;
  assert (select atraso_min from public.atrasos_funcionarios(loja, v_dia) where funcionario_id = ficha) = 5, 'Atraso do Caixa listado';
  assert not exists (select 1 from public.atrasos_funcionarios(loja, v_dia) where funcionario_id = ficha_dono), 'O Dono nao e listado nos atrasos';

  -- Renomear e desativar turnos.
  perform public.guardar_turno(loja, t1, 'Manha 2', ini1, fim1, true);
  perform public.guardar_turno(loja, t3, 'Futuro', ini3, fim3, false);
  reset role;
  assert (select t.nome from public.turnos t join public.funcionarios f on f.turno_id = t.id where f.id = ficha) = 'Manha 2', 'Nome novo aparece na ficha via turno_id';

  perform set_config('request.jwt.claims', json_build_object('sub', u3, 'role', 'authenticated')::text, true);
  set local role authenticated;
  begin
    perform public.marcar_entrada(loja);
    assert false, 'Turno desativado nao aceita entradas';
  exception when invalid_parameter_value then null;
  end;
  reset role;

  -- Historico da configuracao: so o Dono.
  perform set_config('request.jwt.claims', json_build_object('sub', dono, 'role', 'authenticated')::text, true);
  set local role authenticated;
  assert (select count(*) from public.historico_turnos(loja, 100)) = 7, 'Historico: 4 criacoes, renomear, desativar e tolerancia';
  assert not exists (select 1 from public.historico_turnos(loja, 100) where feito_por_nome is distinct from 'Dono teste'), 'Autor identificado';
  assert (select count(*) from public.historico_turnos(loja, 2)) = 2, 'Limite respeitado';
  assert (select count(*) from public.funcionarios_entradas where loja_id = loja) = 3, 'Dono le as entradas da loja (Caixa e dois do Armazem)';
  reset role;

  perform set_config('request.jwt.claims', json_build_object('sub', outro, 'role', 'authenticated')::text, true);
  set local role authenticated;
  assert not exists (select 1 from public.turnos where loja_id = loja) and not exists (select 1 from public.funcionarios_entradas where loja_id = loja), 'Outra loja nao ve turnos nem entradas';
  begin
    perform public.historico_turnos(loja);
    assert false, 'Outra loja nao pede o historico';
  exception when insufficient_privilege then null;
  end;
  begin
    perform public.marcar_entrada(loja);
    assert false, 'Quem nao e funcionario da loja nao marca entrada';
  exception when insufficient_privilege then null;
  end;
  begin
    insert into public.turnos (loja_id, nome, hora_inicio, hora_fim) values (loja2, 'Direto', time '08:00', time '16:00');
    assert false, 'Escrita direta em turnos deve falhar';
  exception when insufficient_privilege then null;
  end;
  reset role;

  -- Os registos de entrada so se acrescentam.
  begin
    update public.funcionarios_entradas set atraso_min = 0 where loja_id = loja;
    assert false, 'Update deve falhar';
  exception when insufficient_privilege then null;
  end;
  begin
    delete from public.funcionarios_entradas where loja_id = loja;
    assert false, 'Delete deve falhar';
  exception when insufficient_privilege then null;
  end;
  begin
    truncate public.funcionarios_entradas;
    assert false, 'Truncate deve falhar';
  exception when insufficient_privilege then null;
  end;
end $$;

rollback;
