-- Aplicada no Supabase como 0301_reabrir_caixa (Sessao D). Reabertura: so Dono, motivo obrigatorio, fecho anterior preservado.
alter table public.fecho_caixa
  add column reaberto_em timestamptz,
  add column reaberto_por uuid references auth.users(id),
  add column motivo_reabertura text;
alter table public.fecho_caixa add constraint fecho_caixa_reabertura_coerente check (
  reaberto_em is null or (reaberto_por is not null and motivo_reabertura is not null and char_length(trim(motivo_reabertura)) > 0)
);
create index on public.fecho_caixa (reaberto_por);
alter table public.fecho_caixa drop constraint fecho_caixa_loja_id_data_key;
create unique index fecho_caixa_ativo_unico on public.fecho_caixa (loja_id, data) where reaberto_em is null;

create or replace function public.fecho_imutavel() returns trigger language plpgsql set search_path = '' as $$
begin
  if tg_op = 'DELETE' then raise exception 'O fecho de caixa nao pode ser apagado'; end if;
  if old.reaberto_em is null and new.reaberto_em is not null
     and (to_jsonb(new) - 'reaberto_em' - 'reaberto_por' - 'motivo_reabertura') = (to_jsonb(old) - 'reaberto_em' - 'reaberto_por' - 'motivo_reabertura') then
    return new;
  end if;
  raise exception 'O fecho de caixa nao pode ser alterado';
end; $$;

create or replace function public.bloquear_dia_fechado() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  perform 1 from public.lojas l where l.id = new.loja_id for share;
  if exists (select 1 from public.fecho_caixa f where f.loja_id = new.loja_id and f.reaberto_em is null and f.data = (new.criado_em at time zone 'Africa/Luanda')::date) then
    raise exception 'O Caixa deste dia ja foi fechado';
  end if;
  return new;
end; $$;

create or replace function public.caixa_resumo(p_loja uuid, p_data date default null)
returns table (data date, fechado boolean, dinheiro_vendas numeric, tpa numeric, transferencia numeric, recebimentos_dinheiro numeric, pagamentos_clientes numeric, saidas_dinheiro numeric, dinheiro_fisico numeric)
language plpgsql stable security definer set search_path = '' as $$
declare v_data date := coalesce(p_data, (now() at time zone 'Africa/Luanda')::date);
begin
  if public.papel_na_loja(p_loja) is null or public.papel_na_loja(p_loja) not in ('dono','caixa') then
    raise exception 'Sem permissao para ver o Caixa desta loja';
  end if;
  return query
  select v_data,
    exists (select 1 from public.fecho_caixa f where f.loja_id = p_loja and f.data = v_data and f.reaberto_em is null),
    coalesce(sum(m.valor) filter (where m.origem = 'venda' and m.metodo = 'dinheiro'), 0),
    coalesce(sum(m.valor) filter (where m.origem = 'venda' and m.metodo = 'tpa'), 0),
    coalesce(sum(m.valor) filter (where m.origem = 'venda' and m.metodo = 'transferencia'), 0),
    coalesce(sum(m.valor) filter (where m.origem = 'recebimento_cliente' and m.metodo = 'dinheiro'), 0),
    coalesce(sum(m.valor) filter (where m.origem = 'recebimento_cliente'), 0),
    coalesce(sum(m.valor) filter (where m.origem = 'saida'), 0),
    coalesce(sum(m.valor) filter (where m.metodo = 'dinheiro' and m.tipo = 'entrada'), 0) - coalesce(sum(m.valor) filter (where m.metodo = 'dinheiro' and m.tipo = 'saida'), 0)
  from public.caixa_movimentos m where m.loja_id = p_loja and m.data_operacional = v_data;
end; $$;

create or replace function public.fechar_caixa(p_loja uuid, p_contado numeric, p_motivo text default null, p_data date default null)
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
  if exists (select 1 from public.fecho_caixa f where f.loja_id = p_loja and f.data = v_data and f.reaberto_em is null) then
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

create function public.reabrir_caixa(p_loja uuid, p_motivo text, p_data date default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_data date := coalesce(p_data, (now() at time zone 'Africa/Luanda')::date);
  v_id uuid;
begin
  if (select auth.uid()) is null then raise exception 'Sem sessao iniciada'; end if;
  if public.papel_na_loja(p_loja) is distinct from 'dono' then
    raise exception 'So o Dono pode reabrir o Caixa';
  end if;
  if p_motivo is null or char_length(trim(p_motivo)) = 0 then raise exception 'O motivo da reabertura e obrigatorio'; end if;
  if char_length(p_motivo) > 200 then raise exception 'Motivo demasiado longo'; end if;
  perform 1 from public.lojas l where l.id = p_loja for update;
  update public.fecho_caixa set reaberto_em = now(), reaberto_por = (select auth.uid()), motivo_reabertura = trim(p_motivo)
  where loja_id = p_loja and data = v_data and reaberto_em is null returning id into v_id;
  if v_id is null then raise exception 'Nao ha fecho ativo para este dia'; end if;
  return jsonb_build_object('fecho_id', v_id, 'data', v_data);
end; $$;

revoke execute on function public.reabrir_caixa(uuid, text, date) from public, anon;
grant execute on function public.reabrir_caixa(uuid, text, date) to authenticated;
