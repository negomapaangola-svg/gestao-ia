-- Aplicada no Supabase como 0300_caixa (Sessao D).
alter table public.caixa_movimentos
  add column origem text not null default 'venda' check (origem in ('venda','saida','recebimento_cliente')),
  add column cliente_id uuid references public.clientes(id),
  add column criado_por uuid default auth.uid(),
  add column data_operacional date generated always as ((criado_em at time zone 'Africa/Luanda')::date) stored;

alter table public.caixa_movimentos add constraint caixa_movimentos_origem_coerente check (
  (origem = 'venda' and tipo = 'entrada' and venda_id is not null and metodo is not null)
  or (origem = 'saida' and tipo = 'saida' and metodo = 'dinheiro' and venda_id is null and cliente_id is null and descricao is not null and char_length(trim(descricao)) > 0)
  or (origem = 'recebimento_cliente' and tipo = 'entrada' and metodo is not null and venda_id is null and cliente_id is not null)
);
create index on public.caixa_movimentos (loja_id, data_operacional);
create index on public.caixa_movimentos (cliente_id);

create table public.fecho_caixa (
  id uuid primary key default gen_random_uuid(),
  loja_id uuid not null references public.lojas(id) on delete cascade,
  data date not null,
  sistema_dinheiro numeric(14,2) not null,
  contado numeric(14,2) not null check (contado >= 0),
  diferenca numeric(14,2) not null,
  motivo text,
  sistema_tpa numeric(14,2) not null default 0,
  sistema_transferencia numeric(14,2) not null default 0,
  pagamentos_clientes numeric(14,2) not null default 0,
  fechado_por uuid not null default auth.uid() references auth.users(id),
  fechado_em timestamptz not null default now(),
  unique (loja_id, data),
  check (diferenca = contado - sistema_dinheiro),
  check (diferenca = 0 or (motivo is not null and char_length(trim(motivo)) > 0))
);
create index on public.fecho_caixa (fechado_por);
alter table public.fecho_caixa enable row level security;
create policy fecho_select on public.fecho_caixa for select to authenticated using ((select public.papel_na_loja(loja_id)) in ('dono','caixa'));
revoke all on public.fecho_caixa from anon, authenticated, public;
grant select on public.fecho_caixa to authenticated;

create function public.fecho_imutavel() returns trigger language plpgsql set search_path = '' as $$
begin raise exception 'O fecho de caixa nao pode ser alterado nem apagado'; end; $$;
create trigger fecho_caixa_imutavel before update or delete on public.fecho_caixa for each row execute function public.fecho_imutavel();

create function public.bloquear_dia_fechado() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  perform 1 from public.lojas l where l.id = new.loja_id for share;
  if exists (select 1 from public.fecho_caixa f where f.loja_id = new.loja_id and f.data = (new.criado_em at time zone 'Africa/Luanda')::date) then
    raise exception 'O Caixa deste dia ja foi fechado';
  end if;
  return new;
end; $$;
revoke execute on function public.bloquear_dia_fechado() from public, anon, authenticated;
create trigger vendas_dia_fechado before insert on public.vendas for each row execute function public.bloquear_dia_fechado();
create trigger caixa_mov_dia_fechado before insert on public.caixa_movimentos for each row execute function public.bloquear_dia_fechado();

create function public.caixa_resumo(p_loja uuid, p_data date default null)
returns table (data date, fechado boolean, dinheiro_vendas numeric, tpa numeric, transferencia numeric, recebimentos_dinheiro numeric, pagamentos_clientes numeric, saidas_dinheiro numeric, dinheiro_fisico numeric)
language plpgsql stable security definer set search_path = '' as $$
declare v_data date := coalesce(p_data, (now() at time zone 'Africa/Luanda')::date);
begin
  if public.papel_na_loja(p_loja) is null or public.papel_na_loja(p_loja) not in ('dono','caixa') then
    raise exception 'Sem permissao para ver o Caixa desta loja';
  end if;
  return query
  select v_data,
    exists (select 1 from public.fecho_caixa f where f.loja_id = p_loja and f.data = v_data),
    coalesce(sum(m.valor) filter (where m.origem = 'venda' and m.metodo = 'dinheiro'), 0),
    coalesce(sum(m.valor) filter (where m.origem = 'venda' and m.metodo = 'tpa'), 0),
    coalesce(sum(m.valor) filter (where m.origem = 'venda' and m.metodo = 'transferencia'), 0),
    coalesce(sum(m.valor) filter (where m.origem = 'recebimento_cliente' and m.metodo = 'dinheiro'), 0),
    coalesce(sum(m.valor) filter (where m.origem = 'recebimento_cliente'), 0),
    coalesce(sum(m.valor) filter (where m.origem = 'saida'), 0),
    coalesce(sum(m.valor) filter (where m.metodo = 'dinheiro' and m.tipo = 'entrada'), 0) - coalesce(sum(m.valor) filter (where m.metodo = 'dinheiro' and m.tipo = 'saida'), 0)
  from public.caixa_movimentos m where m.loja_id = p_loja and m.data_operacional = v_data;
end; $$;

create function public.registar_saida(p_loja uuid, p_valor numeric, p_motivo text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_id uuid;
begin
  if (select auth.uid()) is null then raise exception 'Sem sessao iniciada'; end if;
  if public.papel_na_loja(p_loja) is null or public.papel_na_loja(p_loja) not in ('dono','caixa') then
    raise exception 'Sem permissao para registar saidas nesta loja';
  end if;
  if p_valor is null or p_valor <= 0 or p_valor <> round(p_valor, 2) then raise exception 'O valor da saida tem de ser positivo'; end if;
  if p_motivo is null or char_length(trim(p_motivo)) = 0 then raise exception 'O motivo da saida e obrigatorio'; end if;
  if char_length(p_motivo) > 200 then raise exception 'Motivo demasiado longo'; end if;
  insert into public.caixa_movimentos (loja_id, tipo, metodo, valor, descricao, origem)
  values (p_loja, 'saida', 'dinheiro', p_valor, trim(p_motivo), 'saida') returning id into v_id;
  return jsonb_build_object('movimento_id', v_id, 'valor', p_valor);
end; $$;

create function public.fechar_caixa(p_loja uuid, p_contado numeric, p_motivo text default null, p_data date default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_hoje date := (now() at time zone 'Africa/Luanda')::date;
  v_data date := coalesce(p_data, (now() at time zone 'Africa/Luanda')::date);
  r record; v_dif numeric(14,2); v_id uuid;
begin
  if (select auth.uid()) is null then raise exception 'Sem sessao iniciada'; end if;
  if public.papel_na_loja(p_loja) is null or public.papel_na_loja(p_loja) not in ('dono','caixa') then
    raise exception 'Sem permissao para fechar o Caixa desta loja';
  end if;
  if v_data > v_hoje then raise exception 'Nao se pode fechar um dia futuro'; end if;
  if p_contado is null or p_contado < 0 or p_contado <> round(p_contado, 2) then raise exception 'Valor contado invalido'; end if;
  perform 1 from public.lojas l where l.id = p_loja for update;
  if exists (select 1 from public.fecho_caixa f where f.loja_id = p_loja and f.data = v_data) then
    raise exception 'O Caixa deste dia ja foi fechado';
  end if;
  select * into r from public.caixa_resumo(p_loja, v_data);
  v_dif := p_contado - r.dinheiro_fisico;
  if v_dif <> 0 and (p_motivo is null or char_length(trim(p_motivo)) = 0) then
    raise exception 'Indique o motivo da diferenca';
  end if;
  insert into public.fecho_caixa (loja_id, data, sistema_dinheiro, contado, diferenca, motivo, sistema_tpa, sistema_transferencia, pagamentos_clientes)
  values (p_loja, v_data, r.dinheiro_fisico, p_contado, v_dif, case when v_dif <> 0 then trim(p_motivo) else null end, r.tpa, r.transferencia, r.pagamentos_clientes)
  returning id into v_id;
  return jsonb_build_object('fecho_id', v_id, 'data', v_data, 'sistema', r.dinheiro_fisico, 'contado', p_contado, 'diferenca', v_dif);
end; $$;

revoke execute on function public.caixa_resumo(uuid, date), public.registar_saida(uuid, numeric, text), public.fechar_caixa(uuid, numeric, text, date) from public, anon;
grant execute on function public.caixa_resumo(uuid, date), public.registar_saida(uuid, numeric, text), public.fechar_caixa(uuid, numeric, text, date) to authenticated;
