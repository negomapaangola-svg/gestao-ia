-- Teste de regressao da migracao 1006. Executar so numa base de testes.
begin;
set local plpgsql.check_asserts = on;

do $$
declare
  dono uuid := gen_random_uuid(); caixa uuid := gen_random_uuid();
  loja uuid := gen_random_uuid(); t uuid; recusou boolean := false;
begin
  insert into auth.users (id, email) values (dono, dono||'@teste.local'), (caixa, caixa||'@teste.local');
  insert into public.lojas (id, nome, dono_id) values (loja, 'Teste entrada dono', dono);
  insert into public.membros (loja_id, user_id, papel) values (loja, caixa, 'caixa');
  insert into public.turnos (loja_id, nome, hora_inicio, hora_fim) values (loja, 'Dia', '00:00', '23:59') returning id into t;
  update public.funcionarios set turno_id = t where loja_id = loja;

  perform set_config('request.jwt.claims', json_build_object('sub', dono, 'role', 'authenticated')::text, true);
  set local role authenticated;
  begin
    perform public.marcar_entrada(loja);
  exception when sqlstate '42501' then
    recusou := true;
  end;
  assert recusou, 'O Dono nao marca entrada';
  assert not exists (select 1 from public.meu_turno(loja)), 'O Dono nao tem turno de entrada';
  reset role;

  perform set_config('request.jwt.claims', json_build_object('sub', caixa, 'role', 'authenticated')::text, true);
  set local role authenticated;
  assert exists (select 1 from public.meu_turno(loja) where entrada_marcada = false), 'Funcionario com turno ainda sem entrada';
  perform public.marcar_entrada(loja);
  assert exists (select 1 from public.meu_turno(loja) where entrada_marcada = true), 'Entrada do funcionario marcada';
  assert exists (select 1 from public.equipa_contactos(loja) where turno = 'Dia (00:00 às 23:59)'), 'Contactos mostram o nome e o horario do turno real';
  reset role;

  assert (select count(*) from public.funcionarios_entradas where loja_id = loja) = 1, 'So o funcionario tem entrada registada';
end $$;

rollback;
