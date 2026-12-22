-- 1102: registar_funcionario so aceita contas novas.
-- Antes: um Dono podia passar o user_id de uma conta que ja pertence a outra loja.
-- O trigger membros_apos criava a ficha na loja do Dono e a funcao marcava
-- trocar_palavra_passe, que concluir_troca_palavra_passe le em todas as lojas.
-- Agora: recusa-se qualquer p_user que ja tenha linhas em membros ou funcionarios.
-- Sem outras alteracoes: assinatura, permissoes e restante corpo ficam iguais.

create or replace function public.registar_funcionario(p_loja uuid, p_user uuid, p_nome text, p_telefone text, p_funcao text, p_papel text, p_inicio date, p_salario numeric, p_turno text, p_tem_acesso boolean)
 returns uuid
 language plpgsql
 security definer
 set search_path to ''
as $function$
declare v_id uuid;
begin
  if (select auth.uid()) is null or coalesce(public.papel_na_loja(p_loja),'') <> 'dono' then
    raise exception 'Sem permissao' using errcode = '42501';
  end if;
  if p_papel is null or p_papel not in ('caixa','armazem') then
    raise exception 'Papel invalido' using errcode = '22023';
  end if;
  if p_tem_acesso is distinct from (p_user is not null) then
    raise exception 'Acesso e conta nao coincidem' using errcode = '22023';
  end if;
  if p_tem_acesso then
    if exists (select 1 from public.membros m where m.user_id = p_user)
       or exists (select 1 from public.funcionarios f where f.user_id = p_user) then
      raise exception 'Conta ja associada a uma loja' using errcode = '22023';
    end if;
    insert into public.membros (loja_id, user_id, papel) values (p_loja, p_user, p_papel);
    update public.funcionarios set
      nome = btrim(p_nome),
      telefone = nullif(btrim(p_telefone),''),
      funcao = nullif(btrim(p_funcao),''),
      data_inicio = coalesce(p_inicio, data_inicio),
      turno = coalesce(p_turno,'dia_todo'),
      trocar_palavra_passe = true
    where loja_id = p_loja and user_id = p_user returning id into v_id;
    insert into public.funcionarios_senha_provisoria (user_id, hash)
      select u.id, u.encrypted_password from auth.users u where u.id = p_user
    on conflict (user_id) do update set hash = excluded.hash, criado_em = now();
  else
    insert into public.funcionarios (loja_id, nome, telefone, funcao, papel, data_inicio, turno, tem_acesso)
      values (p_loja, btrim(p_nome), nullif(btrim(p_telefone),''), nullif(btrim(p_funcao),''), p_papel,
              coalesce(p_inicio, (now() at time zone 'Africa/Luanda')::date), coalesce(p_turno,'dia_todo'), false)
      returning id into v_id;
    insert into public.funcionarios_salario (funcionario_id, loja_id) values (v_id, p_loja);
  end if;
  update public.funcionarios_salario set salario_base = coalesce(p_salario,0), atualizado_em = now() where funcionario_id = v_id;
  return v_id;
end $function$;
