-- Fase 2 da Sessao N: historico de auditoria da equipa. So se acrescenta; so o Dono le.
create table public.funcionarios_auditoria (
  id uuid primary key default gen_random_uuid(),
  loja_id uuid not null references public.lojas(id),
  funcionario_id uuid not null references public.funcionarios(id),
  acao text not null check (acao in ('registo','edicao','estado','papel','salario')),
  antes jsonb,
  depois jsonb,
  motivo text,
  feito_por uuid references auth.users(id),
  feito_em timestamptz not null default now()
);
create index funcionarios_auditoria_loja_idx on public.funcionarios_auditoria(loja_id, feito_em desc);
create index funcionarios_auditoria_func_idx on public.funcionarios_auditoria(funcionario_id, feito_em desc);
alter table public.funcionarios_auditoria enable row level security;
revoke all on public.funcionarios_auditoria from anon, authenticated;
grant select on public.funcionarios_auditoria to authenticated;
create policy funcionarios_auditoria_select on public.funcionarios_auditoria for select to authenticated using ((select public.papel_na_loja(funcionarios_auditoria.loja_id)) = 'dono');

create function public.funcionarios_auditoria_guarda() returns trigger language plpgsql set search_path = '' as $$ begin raise exception 'A auditoria so se acrescenta' using errcode = '42501'; end $$;
create trigger funcionarios_auditoria_guarda_linha before update or delete on public.funcionarios_auditoria for each row execute function public.funcionarios_auditoria_guarda();
create trigger funcionarios_auditoria_guarda_tabela before truncate on public.funcionarios_auditoria for each statement execute function public.funcionarios_auditoria_guarda();

create function public.funcionarios_auditar_registo() returns trigger language plpgsql security definer set search_path = '' as $$ declare v public.funcionarios; s numeric; begin select * into v from public.funcionarios where id = new.id; if not found then return null; end if; select salario_base into s from public.funcionarios_salario where funcionario_id = new.id; insert into public.funcionarios_auditoria (loja_id, funcionario_id, acao, depois, feito_por) values (v.loja_id, v.id, 'registo', jsonb_build_object('nome', v.nome, 'papel', v.papel, 'funcao', v.funcao, 'turno', v.turno, 'estado', v.estado, 'tem_acesso', v.tem_acesso, 'salario_base', s), (select auth.uid())); return null; end $$;
create constraint trigger funcionarios_auditar_registo after insert on public.funcionarios deferrable initially deferred for each row execute function public.funcionarios_auditar_registo();

create function public.funcionarios_auditar() returns trigger language plpgsql security definer set search_path = '' as $$ declare v_antes jsonb := '{}'::jsonb; v_depois jsonb := '{}'::jsonb; v_quem uuid := (select auth.uid()); begin if old.criado_em = now() then return new; end if; if new.estado is distinct from old.estado then insert into public.funcionarios_auditoria (loja_id, funcionario_id, acao, antes, depois, motivo, feito_por) values (new.loja_id, new.id, 'estado', jsonb_build_object('estado', old.estado), jsonb_build_object('estado', new.estado), case when new.estado = 'ativo' then null else new.estado_motivo end, v_quem); end if; if new.papel is distinct from old.papel then insert into public.funcionarios_auditoria (loja_id, funcionario_id, acao, antes, depois, feito_por) values (new.loja_id, new.id, 'papel', jsonb_build_object('papel', old.papel), jsonb_build_object('papel', new.papel), v_quem); end if; if new.nome is distinct from old.nome then v_antes := v_antes || jsonb_build_object('nome', old.nome); v_depois := v_depois || jsonb_build_object('nome', new.nome); end if; if new.telefone is distinct from old.telefone then v_antes := v_antes || jsonb_build_object('telefone', old.telefone); v_depois := v_depois || jsonb_build_object('telefone', new.telefone); end if; if new.funcao is distinct from old.funcao then v_antes := v_antes || jsonb_build_object('funcao', old.funcao); v_depois := v_depois || jsonb_build_object('funcao', new.funcao); end if; if new.turno is distinct from old.turno then v_antes := v_antes || jsonb_build_object('turno', old.turno); v_depois := v_depois || jsonb_build_object('turno', new.turno); end if; if new.data_inicio is distinct from old.data_inicio then v_antes := v_antes || jsonb_build_object('data_inicio', old.data_inicio); v_depois := v_depois || jsonb_build_object('data_inicio', new.data_inicio); end if; if v_depois <> '{}'::jsonb then insert into public.funcionarios_auditoria (loja_id, funcionario_id, acao, antes, depois, feito_por) values (new.loja_id, new.id, 'edicao', v_antes, v_depois, v_quem); end if; return new; end $$;
create trigger funcionarios_auditar after update on public.funcionarios for each row execute function public.funcionarios_auditar();

create function public.funcionarios_salario_auditar() returns trigger language plpgsql security definer set search_path = '' as $$ begin if exists (select 1 from public.funcionarios f where f.id = new.funcionario_id and f.criado_em = now()) then return new; end if; insert into public.funcionarios_auditoria (loja_id, funcionario_id, acao, antes, depois, feito_por) values (new.loja_id, new.funcionario_id, 'salario', jsonb_build_object('salario_base', old.salario_base), jsonb_build_object('salario_base', new.salario_base), (select auth.uid())); return new; end $$;
create trigger funcionarios_salario_auditar after update on public.funcionarios_salario for each row when (old.salario_base is distinct from new.salario_base) execute function public.funcionarios_salario_auditar();

revoke all on function public.funcionarios_auditoria_guarda(), public.funcionarios_auditar_registo(), public.funcionarios_auditar(), public.funcionarios_salario_auditar() from public, anon, authenticated;

create function public.historico_funcionario(p_loja uuid, p_funcionario uuid, p_limite integer default 20) returns table (id uuid, acao text, antes jsonb, depois jsonb, motivo text, feito_por_nome text, feito_em timestamptz) language plpgsql stable security definer set search_path = '' as $$ begin if (select auth.uid()) is null or coalesce(public.papel_na_loja(p_loja), '') <> 'dono' then raise exception 'Sem permissao' using errcode = '42501'; end if; return query select a.id, a.acao, a.antes, a.depois, a.motivo, f.nome, a.feito_em from public.funcionarios_auditoria a left join public.funcionarios f on f.loja_id = a.loja_id and f.user_id = a.feito_por where a.loja_id = p_loja and a.funcionario_id = p_funcionario order by a.feito_em desc, a.id desc limit greatest(1, least(coalesce(p_limite, 20), 100)); end $$;
revoke all on function public.historico_funcionario(uuid, uuid, integer) from public, anon;
grant execute on function public.historico_funcionario(uuid, uuid, integer) to authenticated;
