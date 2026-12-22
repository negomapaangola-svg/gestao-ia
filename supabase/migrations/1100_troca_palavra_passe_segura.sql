-- 1100: a troca obrigatoria de palavra-passe so conclui se a senha mudou.
-- Guarda o hash da senha provisoria numa tabela privada (sem acesso para anon/authenticated).

create table if not exists public.funcionarios_senha_provisoria (
  user_id uuid primary key references auth.users (id) on delete cascade,
  hash text not null,
  criado_em timestamptz not null default now()
);

alter table public.funcionarios_senha_provisoria enable row level security;
revoke all on public.funcionarios_senha_provisoria from anon, authenticated;

-- Quem ja tem a marca fica obrigado a trocar a senha actual.
insert into public.funcionarios_senha_provisoria (user_id, hash)
select f.user_id, u.encrypted_password
from public.funcionarios f
join auth.users u on u.id = f.user_id
where f.trocar_palavra_passe and f.user_id is not null
on conflict (user_id) do update set hash = excluded.hash, criado_em = now();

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

create or replace function public.concluir_troca_palavra_passe()
 returns void
 language plpgsql
 security definer
 set search_path to ''
as $function$
declare
  v_uid uuid := (select auth.uid());
  v_pendente boolean;
  v_guardado text;
  v_atual text;
begin
  if v_uid is null then
    raise exception 'Sem sessao' using errcode = '42501';
  end if;
  select coalesce(bool_or(f.trocar_palavra_passe), false) into v_pendente
    from public.funcionarios f where f.user_id = v_uid;
  if not v_pendente then
    return;
  end if;
  select hash into v_guardado from public.funcionarios_senha_provisoria where user_id = v_uid;
  select encrypted_password into v_atual from auth.users where id = v_uid;
  if v_guardado is null or v_atual is not distinct from v_guardado then
    raise exception 'Palavra-passe ainda nao foi alterada' using errcode = '22023';
  end if;
  update public.funcionarios set trocar_palavra_passe = false where user_id = v_uid;
  delete from public.funcionarios_senha_provisoria where user_id = v_uid;
end $function$;

revoke all on function public.concluir_troca_palavra_passe() from public, anon;
grant execute on function public.concluir_troca_palavra_passe() to authenticated;
