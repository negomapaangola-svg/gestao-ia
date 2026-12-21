-- Teste de regressao das migracoes 1002 e 1003. Executar so numa base de testes.
begin;
set local plpgsql.check_asserts = on;

do $$
declare
  dono uuid := gen_random_uuid(); caixa uuid := gen_random_uuid(); outro uuid := gen_random_uuid(); colega uuid := gen_random_uuid();
  loja uuid := gen_random_uuid(); loja2 uuid := gen_random_uuid();
  ficha uuid; ficha_colega uuid; ficha_dono uuid; n integer;
begin
  insert into auth.users (id, email) values (dono, dono||'@teste.local'), (caixa, caixa||'@teste.local'), (outro, outro||'@teste.local'), (colega, colega||'@teste.local');
  insert into public.lojas (id, nome, dono_id) values (loja, 'Teste contactos', dono), (loja2, 'Outra loja', outro);
  insert into public.membros (loja_id, user_id, papel) values (loja, caixa, 'caixa'), (loja, colega, 'armazem');
  select id into strict ficha from public.funcionarios where loja_id = loja and user_id = caixa;
  select id into strict ficha_colega from public.funcionarios where loja_id = loja and user_id = colega;
  update public.funcionarios set nome = 'Dono teste', telefone = '900000001' where loja_id = loja and user_id = dono returning id into ficha_dono;

  perform set_config('request.jwt.claims', json_build_object('sub', caixa, 'role', 'authenticated')::text, true);
  set local role authenticated;
  assert (select count(*) from public.equipa_contactos(loja)) = 3, 'Caixa ve os tres contactos ativos';
  assert exists (select 1 from public.equipa_contactos(loja) where id = ficha_dono and email = dono||'@teste.local' and telefone = '900000001'), 'Contacto do Dono visivel';
  assert not exists (select 1 from public.equipa_contactos(loja2)), 'Caixa nao ve contactos de outra loja';
  assert not exists (select 1 from public.dados_acesso_bloqueado()), 'Conta ativa nao tem registo de bloqueio';
  reset role;

  perform set_config('request.jwt.claims', json_build_object('sub', dono, 'role', 'authenticated')::text, true);
  set local role authenticated;
  perform public.alterar_estado_funcionario(loja, ficha, 'desligado', 'Bloqueio de teste');
  perform public.alterar_estado_funcionario(loja, ficha_colega, 'suspenso', 'Suspensao de teste');
  assert (select count(*) from public.equipa_contactos(loja)) = 1, 'Suspenso e bloqueado saem dos contactos';
  assert not exists (select 1 from public.dados_acesso_bloqueado()), 'Dono ativo nao recebe os dados de bloqueio de terceiros';
  reset role;

  perform set_config('request.jwt.claims', json_build_object('sub', caixa, 'role', 'authenticated')::text, true);
  set local role authenticated;
  assert not exists (select 1 from public.equipa_contactos(loja)), 'Conta bloqueada nao ve contactos';
  select count(*) into n from public.dados_acesso_bloqueado();
  assert n = 1, 'Conta bloqueada ve apenas o proprio registo';
  assert exists (select 1 from public.dados_acesso_bloqueado() where estado = 'desligado' and motivo = 'Bloqueio de teste' and desde is not null and dono_nome = 'Dono teste' and dono_telefone = '900000001' and dono_email = dono||'@teste.local'), 'Dados do proprio bloqueio e contacto do Dono';
  reset role;

  perform set_config('request.jwt.claims', json_build_object('sub', colega, 'role', 'authenticated')::text, true);
  set local role authenticated;
  assert not exists (select 1 from public.equipa_contactos(loja)), 'Conta suspensa nao ve contactos';
  assert (select count(*) from public.dados_acesso_bloqueado() where estado = 'suspenso' and motivo = 'Suspensao de teste') = 1, 'Conta suspensa ve a sua suspensao';
  reset role;
end $$;

rollback;
