-- Fase 3 da Sessao N: turnos, tolerancia, entradas e historico da configuracao. RASCUNHO: nao aplicar em producao sem aprovacao do Dono.
create table public.turnos (
  id uuid primary key default gen_random_uuid(),
  loja_id uuid not null references public.lojas(id),
  nome text not null check (length(btrim(nome)) between 1 and 60),
  hora_inicio time not null,
  hora_fim time not null check (hora_fim <> hora_inicio),
  ativo boolean not null default true,
  criado_em timestamptz not null default now()
);
create unique index turnos_nome_idx on public.turnos(loja_id, lower(btrim(nome)));

create table public.turnos_config (
  loja_id uuid primary key references public.lojas(id),
  tolerancia_min integer not null default 0 check (tolerancia_min between 0 and 120),
  atualizado_em timestamptz not null default now()
);

alter table public.funcionarios add column turno_id uuid references public.turnos(id);

create table public.funcionarios_entradas (
  id uuid primary key default gen_random_uuid(),
  loja_id uuid not null references public.lojas(id),
  funcionario_id uuid not null references public.funcionarios(id),
  turno_id uuid not null references public.turnos(id),
  dia_turno date not null,
  marcada_em timestamptz not null default now(),
  atraso_min integer not null check (atraso_min >= 0),
  fora_do_turno boolean not null default false,
  unique (funcionario_id, turno_id, dia_turno)
);
create index funcionarios_entradas_loja_idx on public.funcionarios_entradas(loja_id, dia_turno desc);

alter table public.turnos enable row level security;
alter table public.turnos_config enable row level security;
alter table public.funcionarios_entradas enable row level security;
revoke all on public.turnos, public.turnos_config, public.funcionarios_entradas from anon, authenticated;
grant select on public.turnos, public.turnos_config, public.funcionarios_entradas to authenticated;
create policy turnos_select on public.turnos for select to authenticated using ((select public.papel_na_loja(turnos.loja_id)) = 'dono');
create policy turnos_config_select on public.turnos_config for select to authenticated using ((select public.papel_na_loja(turnos_config.loja_id)) = 'dono');
create policy funcionarios_entradas_select on public.funcionarios_entradas for select to authenticated using ((select public.papel_na_loja(funcionarios_entradas.loja_id)) = 'dono');

create function public.funcionarios_entradas_guarda() returns trigger language plpgsql set search_path = '' as $$ begin raise exception 'Os registos de entrada so se acrescentam' using errcode = '42501'; end $$;
create trigger funcionarios_entradas_guarda_linha before update or delete on public.funcionarios_entradas for each row execute function public.funcionarios_entradas_guarda();
create trigger funcionarios_entradas_guarda_tabela before truncate on public.funcionarios_entradas for each statement execute function public.funcionarios_entradas_guarda();
revoke all on function public.funcionarios_entradas_guarda() from public, anon, authenticated;

-- A auditoria passa a aceitar eventos da loja (turnos e tolerancia), sem funcionario.
alter table public.funcionarios_auditoria alter column funcionario_id drop not null;
alter table public.funcionarios_auditoria drop constraint if exists funcionarios_auditoria_acao_check;
alter table public.funcionarios_auditoria add constraint funcionarios_auditoria_acao_check check (acao in ('registo','edicao','estado','papel','salario','turno','tolerancia'));

create function public.guardar_turno(p_loja uuid, p_id uuid, p_nome text, p_inicio time, p_fim time, p_ativo boolean) returns uuid language plpgsql security definer set search_path = '' as $$ declare v_id uuid; v_antes public.turnos; v_depois public.turnos; begin if (select auth.uid()) is null or coalesce(public.papel_na_loja(p_loja), '') <> 'dono' then raise exception 'Sem permissao' using errcode = '42501'; end if; if p_nome is null or length(btrim(p_nome)) = 0 or p_inicio is null or p_fim is null or p_inicio = p_fim then raise exception 'Turno invalido' using errcode = '22023'; end if; if p_id is null then insert into public.turnos (loja_id, nome, hora_inicio, hora_fim, ativo) values (p_loja, btrim(p_nome), p_inicio, p_fim, coalesce(p_ativo, true)) returning * into v_depois; insert into public.funcionarios_auditoria (loja_id, acao, depois, feito_por) values (p_loja, 'turno', to_jsonb(v_depois) - 'loja_id' - 'criado_em', (select auth.uid())); return v_depois.id; end if; select * into v_antes from public.turnos where id = p_id and loja_id = p_loja for update; if not found then raise exception 'Turno nao encontrado' using errcode = '22023'; end if; update public.turnos set nome = btrim(p_nome), hora_inicio = p_inicio, hora_fim = p_fim, ativo = coalesce(p_ativo, ativo) where id = p_id returning * into v_depois; if to_jsonb(v_antes) is distinct from to_jsonb(v_depois) then insert into public.funcionarios_auditoria (loja_id, acao, antes, depois, feito_por) values (p_loja, 'turno', to_jsonb(v_antes) - 'loja_id' - 'criado_em', to_jsonb(v_depois) - 'loja_id' - 'criado_em', (select auth.uid())); end if; if v_antes.nome is distinct from v_depois.nome then update public.funcionarios set turno = v_depois.nome where turno_id = p_id and loja_id = p_loja; end if; return p_id; end $$;

create function public.guardar_tolerancia(p_loja uuid, p_minutos integer) returns void language plpgsql security definer set search_path = '' as $$ declare v_antes integer; begin if (select auth.uid()) is null or coalesce(public.papel_na_loja(p_loja), '') <> 'dono' then raise exception 'Sem permissao' using errcode = '42501'; end if; if p_minutos is null or p_minutos < 0 or p_minutos > 120 then raise exception 'Tolerancia invalida' using errcode = '22023'; end if; select tolerancia_min into v_antes from public.turnos_config where loja_id = p_loja for update; if v_antes is not distinct from p_minutos then return; end if; insert into public.turnos_config (loja_id, tolerancia_min) values (p_loja, p_minutos) on conflict (loja_id) do update set tolerancia_min = excluded.tolerancia_min, atualizado_em = now(); insert into public.funcionarios_auditoria (loja_id, acao, antes, depois, feito_por) values (p_loja, 'tolerancia', jsonb_build_object('tolerancia_min', coalesce(v_antes, 0)), jsonb_build_object('tolerancia_min', p_minutos), (select auth.uid())); end $$;

create function public.atribuir_turno(p_loja uuid, p_funcionario uuid, p_turno uuid) returns void language plpgsql security definer set search_path = '' as $$ declare v_nome text; begin if (select auth.uid()) is null or coalesce(public.papel_na_loja(p_loja), '') <> 'dono' then raise exception 'Sem permissao' using errcode = '42501'; end if; if p_turno is not null then select nome into v_nome from public.turnos where id = p_turno and loja_id = p_loja and ativo; if not found then raise exception 'Turno invalido' using errcode = '22023'; end if; end if; update public.funcionarios set turno_id = p_turno, turno = v_nome where id = p_funcionario and loja_id = p_loja; if not found then raise exception 'Funcionario nao encontrado' using errcode = '22023'; end if; end $$;

create function public.marcar_entrada(p_loja uuid) returns public.funcionarios_entradas language plpgsql security definer set search_path = '' as $$ declare f public.funcionarios; t public.turnos; c integer; agora timestamp := now() at time zone 'Africa/Luanda'; dia date; ini timestamp; fim timestamp; noturno boolean; fora boolean; atraso integer; r public.funcionarios_entradas; begin if (select auth.uid()) is null then raise exception 'Sem permissao' using errcode = '42501'; end if; select * into f from public.funcionarios where loja_id = p_loja and user_id = (select auth.uid()) and estado = 'ativo'; if not found then raise exception 'Sem permissao' using errcode = '42501'; end if; if f.turno_id is null then raise exception 'Sem turno atribuido' using errcode = '22023'; end if; select * into t from public.turnos where id = f.turno_id and loja_id = p_loja and ativo; if not found then raise exception 'Turno inativo' using errcode = '22023'; end if; select coalesce((select tolerancia_min from public.turnos_config where loja_id = p_loja), 0) into c; noturno := t.hora_fim < t.hora_inicio; dia := agora::date; if noturno and agora::time < t.hora_fim then dia := dia - 1; end if; ini := dia + t.hora_inicio; fim := case when noturno then (dia + 1) + t.hora_fim else dia + t.hora_fim end; fora := agora < ini or agora > fim; atraso := case when fora then 0 else greatest(0, floor(extract(epoch from agora - ini) / 60)::integer - c) end; begin insert into public.funcionarios_entradas (loja_id, funcionario_id, turno_id, dia_turno, atraso_min, fora_do_turno) values (p_loja, f.id, t.id, dia, atraso, fora) returning * into r; exception when unique_violation then raise exception 'Entrada ja marcada' using errcode = '23505'; end; return r; end $$;

create function public.meu_turno(p_loja uuid) returns table (turno_nome text, hora_inicio time, hora_fim time, tolerancia_min integer, entrada_marcada boolean) language plpgsql stable security definer set search_path = '' as $$ declare agora timestamp := now() at time zone 'Africa/Luanda'; begin if (select auth.uid()) is null then raise exception 'Sem permissao' using errcode = '42501'; end if; return query select t.nome, t.hora_inicio, t.hora_fim, coalesce((select c.tolerancia_min from public.turnos_config c where c.loja_id = p_loja), 0), exists (select 1 from public.funcionarios_entradas e where e.funcionario_id = f.id and e.turno_id = t.id and e.dia_turno = case when t.hora_fim < t.hora_inicio and agora::time < t.hora_fim then agora::date - 1 else agora::date end) from public.funcionarios f join public.turnos t on t.id = f.turno_id and t.ativo where f.loja_id = p_loja and f.user_id = (select auth.uid()) and f.estado = 'ativo'; end $$;

create function public.atrasos_funcionarios(p_loja uuid, p_dia date) returns table (funcionario_id uuid, nome text, turno_nome text, marcada_em timestamptz, atraso_min integer) language plpgsql stable security definer set search_path = '' as $$ begin if (select auth.uid()) is null or coalesce(public.papel_na_loja(p_loja), '') <> 'dono' then raise exception 'Sem permissao' using errcode = '42501'; end if; return query select e.funcionario_id, f.nome, t.nome, e.marcada_em, e.atraso_min from public.funcionarios_entradas e join public.funcionarios f on f.id = e.funcionario_id join public.turnos t on t.id = e.turno_id where e.loja_id = p_loja and e.dia_turno = p_dia and e.atraso_min > 0 order by e.atraso_min desc, e.marcada_em; end $$;

create function public.historico_turnos(p_loja uuid, p_limite integer default 20) returns table (id uuid, acao text, antes jsonb, depois jsonb, feito_por_nome text, feito_em timestamptz) language plpgsql stable security definer set search_path = '' as $$ begin if (select auth.uid()) is null or coalesce(public.papel_na_loja(p_loja), '') <> 'dono' then raise exception 'Sem permissao' using errcode = '42501'; end if; return query select a.id, a.acao, a.antes, a.depois, f.nome, a.feito_em from public.funcionarios_auditoria a left join public.funcionarios f on f.loja_id = a.loja_id and f.user_id = a.feito_por where a.loja_id = p_loja and a.acao in ('turno','tolerancia') order by a.feito_em desc, a.id desc limit greatest(1, least(coalesce(p_limite, 20), 100)); end $$;

revoke all on function public.guardar_turno(uuid, uuid, text, time, time, boolean), public.guardar_tolerancia(uuid, integer), public.atribuir_turno(uuid, uuid, uuid), public.marcar_entrada(uuid), public.meu_turno(uuid), public.atrasos_funcionarios(uuid, date), public.historico_turnos(uuid, integer) from public, anon;
grant execute on function public.guardar_turno(uuid, uuid, text, time, time, boolean), public.guardar_tolerancia(uuid, integer), public.atribuir_turno(uuid, uuid, uuid), public.marcar_entrada(uuid), public.meu_turno(uuid), public.atrasos_funcionarios(uuid, date), public.historico_turnos(uuid, integer) to authenticated;
