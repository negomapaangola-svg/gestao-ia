-- Reconstruida a partir do estado da base de dados (migracao 1000_equipa_acesso aplicada em producao).
-- Estado anterior a 1001 (periodo do salario) e 1002 (motivo do bloqueio).
create table public.funcionarios (
  id uuid primary key default gen_random_uuid(),
  loja_id uuid not null references public.lojas(id),
  user_id uuid references auth.users(id),
  nome text not null check (char_length(btrim(nome)) between 1 and 120),
  telefone text check (telefone is null or char_length(telefone) <= 30),
  funcao text check (funcao is null or char_length(funcao) <= 60),
  papel text not null check (papel in ('dono','caixa','armazem')),
  data_inicio date not null default ((now() at time zone 'Africa/Luanda')::date),
  turno text not null default 'dia_todo' check (turno in ('manha','tarde','dia_todo')),
  estado text not null default 'ativo' check (estado in ('ativo','suspenso','desligado')),
  tem_acesso boolean not null default false,
  trocar_palavra_passe boolean not null default false,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now(),
  constraint funcionarios_acesso_coerente check (tem_acesso = (user_id is not null)),
  constraint funcionarios_user_unico unique (loja_id, user_id),
  constraint funcionarios_membro_fk foreign key (loja_id, user_id) references public.membros(loja_id, user_id)
);
create index funcionarios_loja_idx on public.funcionarios(loja_id);
create table public.funcionarios_salario (
  funcionario_id uuid primary key references public.funcionarios(id),
  loja_id uuid not null references public.lojas(id),
  salario_base numeric not null default 0 check (salario_base >= 0),
  atualizado_em timestamptz not null default now()
);
create index funcionarios_salario_loja_idx on public.funcionarios_salario(loja_id);
alter table public.funcionarios enable row level security;
alter table public.funcionarios_salario enable row level security;
revoke all on public.funcionarios, public.funcionarios_salario from anon, authenticated;
grant select on public.funcionarios, public.funcionarios_salario to authenticated;

create or replace function public.e_membro(p_loja uuid) returns boolean language sql stable security definer set search_path = '' as $$ select exists (select 1 from public.membros m where m.loja_id = p_loja and m.user_id = (select auth.uid()) and coalesce((select f.estado = 'ativo' from public.funcionarios f where f.loja_id = m.loja_id and f.user_id = m.user_id), true)); $$;
create or replace function public.papel_na_loja(p_loja uuid) returns text language sql stable security definer set search_path = '' as $$ select m.papel from public.membros m where m.loja_id = p_loja and m.user_id = (select auth.uid()) and coalesce((select f.estado = 'ativo' from public.funcionarios f where f.loja_id = m.loja_id and f.user_id = m.user_id), true); $$;

create policy funcionarios_select on public.funcionarios for select to authenticated using (user_id = (select auth.uid()) or (select public.papel_na_loja(funcionarios.loja_id)) = 'dono');
create policy funcionarios_salario_select on public.funcionarios_salario for select to authenticated using ((select public.papel_na_loja(funcionarios_salario.loja_id)) = 'dono' or exists (select 1 from public.funcionarios f where f.id = funcionarios_salario.funcionario_id and f.user_id = (select auth.uid())));

insert into public.funcionarios (loja_id, user_id, nome, papel, tem_acesso) select m.loja_id, m.user_id, coalesce(nullif(split_part(u.email,'@',1),''),'Sem nome'), m.papel, true from public.membros m left join auth.users u on u.id = m.user_id on conflict (loja_id, user_id) do nothing;
insert into public.funcionarios_salario (funcionario_id, loja_id) select f.id, f.loja_id from public.funcionarios f on conflict do nothing;

create function public.funcionarios_guarda() returns trigger language plpgsql security definer set search_path = '' as $$ begin if tg_op = 'DELETE' then raise exception 'Funcionarios nao se apagam: suspenda ou desligue' using errcode = '42501'; end if; if tg_op = 'INSERT' then if new.papel = 'dono' and exists (select 1 from public.funcionarios f where f.loja_id = new.loja_id and f.papel = 'dono') then raise exception 'A loja ja tem Dono' using errcode = '23514'; end if; return new; end if; if new.id <> old.id or new.loja_id <> old.loja_id or new.user_id is distinct from old.user_id then raise exception 'Identidade do funcionario nao muda' using errcode = '22023'; end if; if old.estado = 'desligado' and new.estado <> 'desligado' then raise exception 'Funcionario desligado nao volta' using errcode = '22023'; end if; if (old.papel = 'dono' or new.papel = 'dono') and (new.papel <> old.papel or new.estado <> 'ativo' or new.tem_acesso is not true) then raise exception 'O unico Dono nao pode ser alterado' using errcode = '22023'; end if; new.atualizado_em := now(); return new; end $$;
create function public.membros_guarda() returns trigger language plpgsql security definer set search_path = '' as $$ begin if tg_op = 'DELETE' then raise exception 'Membros nao se apagam' using errcode = '42501'; end if; if tg_op = 'INSERT' then if new.papel = 'dono' and exists (select 1 from public.membros m where m.loja_id = new.loja_id and m.papel = 'dono') then raise exception 'A loja ja tem Dono' using errcode = '23514'; end if; return new; end if; if new.loja_id <> old.loja_id or new.user_id <> old.user_id then raise exception 'Membro nao muda de loja nem de conta' using errcode = '23514'; end if; if (old.papel = 'dono') <> (new.papel = 'dono') then raise exception 'O papel do Dono nao pode mudar' using errcode = '23514'; end if; return new; end $$;
create function public.membros_apos() returns trigger language plpgsql security definer set search_path = '' as $$ declare v_nome text; begin if tg_op = 'INSERT' then select coalesce(nullif(split_part(u.email,'@',1),''),'Sem nome') into v_nome from auth.users u where u.id = new.user_id; insert into public.funcionarios (loja_id, user_id, nome, papel, tem_acesso) values (new.loja_id, new.user_id, coalesce(v_nome,'Sem nome'), new.papel, true) on conflict (loja_id, user_id) do nothing; insert into public.funcionarios_salario (funcionario_id, loja_id) select f.id, f.loja_id from public.funcionarios f where f.loja_id = new.loja_id and f.user_id = new.user_id on conflict do nothing; else update public.funcionarios set papel = new.papel where loja_id = new.loja_id and user_id = new.user_id and papel <> new.papel; end if; return new; end $$;
create trigger funcionarios_guarda before insert or update or delete on public.funcionarios for each row execute function public.funcionarios_guarda();
create trigger membros_guarda before insert or update or delete on public.membros for each row execute function public.membros_guarda();
create trigger membros_apos after insert or update on public.membros for each row execute function public.membros_apos();
revoke all on function public.funcionarios_guarda(), public.membros_guarda(), public.membros_apos() from public, anon;

create function public.registar_funcionario(p_loja uuid, p_user uuid, p_nome text, p_telefone text, p_funcao text, p_papel text, p_inicio date, p_salario numeric, p_turno text, p_tem_acesso boolean) returns uuid language plpgsql security definer set search_path = '' as $$ declare v_id uuid; begin if (select auth.uid()) is null or coalesce(public.papel_na_loja(p_loja),'') <> 'dono' then raise exception 'Sem permissao' using errcode = '42501'; end if; if p_papel is null or p_papel not in ('caixa','armazem') then raise exception 'Papel invalido' using errcode = '22023'; end if; if p_tem_acesso is distinct from (p_user is not null) then raise exception 'Acesso e conta nao coincidem' using errcode = '22023'; end if; if p_tem_acesso then insert into public.membros (loja_id, user_id, papel) values (p_loja, p_user, p_papel); update public.funcionarios set nome = btrim(p_nome), telefone = nullif(btrim(p_telefone),''), funcao = nullif(btrim(p_funcao),''), data_inicio = coalesce(p_inicio, data_inicio), turno = coalesce(p_turno,'dia_todo'), trocar_palavra_passe = true where loja_id = p_loja and user_id = p_user returning id into v_id; else insert into public.funcionarios (loja_id, nome, telefone, funcao, papel, data_inicio, turno, tem_acesso) values (p_loja, btrim(p_nome), nullif(btrim(p_telefone),''), nullif(btrim(p_funcao),''), p_papel, coalesce(p_inicio, (now() at time zone 'Africa/Luanda')::date), coalesce(p_turno,'dia_todo'), false) returning id into v_id; insert into public.funcionarios_salario (funcionario_id, loja_id) values (v_id, p_loja); end if; update public.funcionarios_salario set salario_base = coalesce(p_salario,0), atualizado_em = now() where funcionario_id = v_id; return v_id; end $$;
create function public.editar_funcionario(p_loja uuid, p_id uuid, p_nome text, p_telefone text, p_funcao text, p_papel text, p_inicio date, p_salario numeric, p_turno text) returns void language plpgsql security definer set search_path = '' as $$ declare v public.funcionarios; begin if (select auth.uid()) is null or coalesce(public.papel_na_loja(p_loja),'') <> 'dono' then raise exception 'Sem permissao' using errcode = '42501'; end if; select * into v from public.funcionarios where id = p_id and loja_id = p_loja for update; if not found then raise exception 'Funcionario nao encontrado' using errcode = '22023'; end if; if v.papel = 'dono' then if p_papel is not null and p_papel <> 'dono' then raise exception 'O papel do Dono nao pode mudar' using errcode = '22023'; end if; elsif p_papel is not null and p_papel not in ('caixa','armazem') then raise exception 'Papel invalido' using errcode = '22023'; end if; update public.funcionarios set nome = coalesce(btrim(p_nome), nome), telefone = nullif(btrim(p_telefone),''), funcao = nullif(btrim(p_funcao),''), papel = coalesce(p_papel, papel), data_inicio = coalesce(p_inicio, data_inicio), turno = coalesce(p_turno, turno) where id = p_id; if p_salario is not null then update public.funcionarios_salario set salario_base = p_salario, atualizado_em = now() where funcionario_id = p_id; end if; end $$;
create function public.alterar_estado_funcionario(p_loja uuid, p_id uuid, p_estado text) returns uuid language plpgsql security definer set search_path = '' as $$ declare v public.funcionarios; begin if (select auth.uid()) is null or coalesce(public.papel_na_loja(p_loja),'') <> 'dono' then raise exception 'Sem permissao' using errcode = '42501'; end if; if p_estado is null or p_estado not in ('ativo','suspenso','desligado') then raise exception 'Estado invalido' using errcode = '22023'; end if; select * into v from public.funcionarios where id = p_id and loja_id = p_loja for update; if not found then raise exception 'Funcionario nao encontrado' using errcode = '22023'; end if; if v.papel = 'dono' or v.user_id = (select auth.uid()) then raise exception 'O Dono nao pode ser suspenso nem desligado' using errcode = '22023'; end if; update public.funcionarios set estado = p_estado where id = p_id; return v.user_id; end $$;
revoke all on function public.registar_funcionario(uuid, uuid, text, text, text, text, date, numeric, text, boolean), public.editar_funcionario(uuid, uuid, text, text, text, text, date, numeric, text), public.alterar_estado_funcionario(uuid, uuid, text) from public, anon;
grant execute on function public.registar_funcionario(uuid, uuid, text, text, text, text, date, numeric, text, boolean), public.editar_funcionario(uuid, uuid, text, text, text, text, date, numeric, text), public.alterar_estado_funcionario(uuid, uuid, text) to authenticated;

-- Definicao copiada da producao em 2026-12-21 (pg_get_functiondef).
create or replace function public.concluir_troca_palavra_passe() returns void language sql security definer set search_path = '' as $$ update public.funcionarios set trocar_palavra_passe = false where user_id = (select auth.uid()); $$;
revoke all on function public.concluir_troca_palavra_passe() from public, anon;
grant execute on function public.concluir_troca_palavra_passe() to authenticated;
