-- 0600_dashboard_relatorios (aplicada no Supabase Gestao IA). Sessao F. Nao altera tabelas.
-- Fuso Africa/Luanda. p_agora existe para testar a troca de dia; por defeito now().

-- Leituras isoladas para D e E (0601 liga-as a D e E). Sem execute para authenticated e anon.
create or replace function public.f_ler_despesas(p_loja uuid, p_de timestamptz, p_ate timestamptz)
returns numeric language sql stable security definer set search_path = '' as $$ select 0::numeric $$;
create or replace function public.f_ler_caixa_fechado(p_loja uuid, p_dia date)
returns boolean language sql stable security definer set search_path = '' as $$ select false $$;
create or replace function public.f_ler_pagamentos_clientes(p_loja uuid, p_de timestamptz, p_ate timestamptz)
returns numeric language sql stable security definer set search_path = '' as $$ select 0::numeric $$;
create or replace function public.f_ler_total_a_receber(p_loja uuid)
returns numeric language sql stable security definer set search_path = '' as $$ select 0::numeric $$;
revoke execute on function public.f_ler_despesas(uuid, timestamptz, timestamptz) from public, anon, authenticated;
revoke execute on function public.f_ler_caixa_fechado(uuid, date) from public, anon, authenticated;
revoke execute on function public.f_ler_pagamentos_clientes(uuid, timestamptz, timestamptz) from public, anon, authenticated;
revoke execute on function public.f_ler_total_a_receber(uuid) from public, anon, authenticated;

create or replace function public.dashboard_resumo(p_loja uuid, p_agora timestamptz default now())
returns table (vendas_hoje numeric, lucro_hoje numeric, caixa numeric, vendas_sem_custo numeric)
language plpgsql stable security definer set search_path = '' as $$
declare
  v_papel text := public.papel_na_loja(p_loja);
  v_de timestamptz := (((p_agora at time zone 'Africa/Luanda')::date)::timestamp at time zone 'Africa/Luanda');
  v_ate timestamptz := v_de + interval '1 day';
  v_vendas numeric; v_lucro numeric; v_sem numeric; v_caixa numeric;
begin
  if (select auth.uid()) is null or v_papel is null or v_papel not in ('dono','caixa') then
    raise exception 'Sem permissao para ver o Dashboard financeiro' using errcode = '42501';
  end if;
  select coalesce(sum(v.total), 0) into v_vendas from public.vendas v
    where v.loja_id = p_loja and v.criado_em >= v_de and v.criado_em < v_ate;
  select coalesce(sum(m.valor) filter (where m.tipo = 'entrada'), 0) - coalesce(sum(m.valor) filter (where m.tipo = 'saida'), 0)
    into v_caixa from public.caixa_movimentos m
    where m.loja_id = p_loja and m.metodo = 'dinheiro' and m.criado_em >= v_de and m.criado_em < v_ate;
  if v_papel = 'dono' then
    select coalesce(sum(round(i.quantidade * i.preco_unitario, 2) - round(i.quantidade * i.custo_unitario, 2)) filter (where i.custo_unitario > 0), 0),
           coalesce(sum(round(i.quantidade * i.preco_unitario, 2)) filter (where i.custo_unitario = 0), 0)
      into v_lucro, v_sem
      from public.itens_venda i join public.vendas v on v.id = i.venda_id
      where v.loja_id = p_loja and v.criado_em >= v_de and v.criado_em < v_ate;
  end if;
  return query select v_vendas, v_lucro, v_caixa, v_sem;
end $$;

create or replace function public.relatorio_mes(p_loja uuid, p_agora timestamptz default now())
returns table (vendas numeric, custo numeric, despesas numeric, lucro numeric, vendas_sem_custo numeric, produtos_sem_custo bigint)
language plpgsql stable security definer set search_path = '' as $$
declare
  v_de timestamptz := ((date_trunc('month', (p_agora at time zone 'Africa/Luanda'))::date)::timestamp at time zone 'Africa/Luanda');
  v_ate timestamptz := ((date_trunc('month', (p_agora at time zone 'Africa/Luanda'))::date + interval '1 month')::timestamp at time zone 'Africa/Luanda');
  v_vendas numeric; v_com numeric; v_custo numeric; v_sem numeric; v_desp numeric; v_nsem bigint;
begin
  if (select auth.uid()) is null or public.papel_na_loja(p_loja) is distinct from 'dono' then
    raise exception 'Apenas o Dono ve os Relatorios' using errcode = '42501';
  end if;
  select coalesce(sum(v.total), 0) into v_vendas from public.vendas v
    where v.loja_id = p_loja and v.criado_em >= v_de and v.criado_em < v_ate;
  select coalesce(sum(round(i.quantidade * i.preco_unitario, 2)) filter (where i.custo_unitario > 0), 0),
         coalesce(sum(round(i.quantidade * i.custo_unitario, 2)) filter (where i.custo_unitario > 0), 0),
         coalesce(sum(round(i.quantidade * i.preco_unitario, 2)) filter (where i.custo_unitario = 0), 0)
    into v_com, v_custo, v_sem
    from public.itens_venda i join public.vendas v on v.id = i.venda_id
    where v.loja_id = p_loja and v.criado_em >= v_de and v.criado_em < v_ate;
  v_desp := public.f_ler_despesas(p_loja, v_de, v_ate);
  select count(*) into v_nsem from public.produtos p where p.loja_id = p_loja and p.ativo and p.preco_custo = 0;
  return query select v_vendas, v_custo, v_desp, v_com - v_custo - v_desp, v_sem, v_nsem;
end $$;

create or replace function public.top_produtos_lucro(p_loja uuid, p_agora timestamptz default now(), p_limite int default 5)
returns table (produto_id uuid, nome text, unidade text, quantidade numeric, vendas numeric, lucro numeric)
language plpgsql stable security definer set search_path = '' as $$
declare
  v_de timestamptz := ((date_trunc('month', (p_agora at time zone 'Africa/Luanda'))::date)::timestamp at time zone 'Africa/Luanda');
  v_ate timestamptz := ((date_trunc('month', (p_agora at time zone 'Africa/Luanda'))::date + interval '1 month')::timestamp at time zone 'Africa/Luanda');
begin
  if (select auth.uid()) is null or public.papel_na_loja(p_loja) is distinct from 'dono' then
    raise exception 'Apenas o Dono ve os Relatorios' using errcode = '42501';
  end if;
  return query
    select p.id, p.nome, p.unidade, sum(i.quantidade)::numeric,
           sum(round(i.quantidade * i.preco_unitario, 2))::numeric,
           sum(round(i.quantidade * i.preco_unitario, 2) - round(i.quantidade * i.custo_unitario, 2))::numeric as lucro
    from public.itens_venda i
      join public.vendas v on v.id = i.venda_id
      join public.produtos p on p.id = i.produto_id
    where v.loja_id = p_loja and p.loja_id = p_loja and i.custo_unitario > 0 and v.criado_em >= v_de and v.criado_em < v_ate
    group by p.id, p.nome, p.unidade
    order by 6 desc, p.nome
    limit greatest(p_limite, 1);
end $$;

create or replace function public.produtos_sem_custo(p_loja uuid)
returns table (produto_id uuid, nome text, unidade text)
language plpgsql stable security definer set search_path = '' as $$
begin
  if (select auth.uid()) is null or public.papel_na_loja(p_loja) is distinct from 'dono' then
    raise exception 'Apenas o Dono ve os Relatorios' using errcode = '42501';
  end if;
  return query select p.id, p.nome, p.unidade from public.produtos p
    where p.loja_id = p_loja and p.ativo and p.preco_custo = 0 order by p.nome;
end $$;

create or replace function public.alertas_loja(p_loja uuid, p_agora timestamptz default now(), p_dias_parado int default 30, p_dias_validade int default 30)
returns table (tipo text, produto_id uuid, nome text, unidade text, valor numeric)
language plpgsql stable security definer set search_path = '' as $$
declare
  v_papel text := public.papel_na_loja(p_loja);
  v_hoje date := (p_agora at time zone 'Africa/Luanda')::date;
begin
  if (select auth.uid()) is null or v_papel is null or v_papel not in ('dono','caixa','armazem') then
    raise exception 'Sem permissao' using errcode = '42501';
  end if;
  return query
  with st as (
    select p.id, p.nome, p.unidade, p.validade, p.criado_em,
           coalesce((select sum(s.quantidade) from public.stock_armazem s where s.produto_id = p.id), 0) as qtd,
           (select max(v.criado_em) from public.itens_venda i join public.vendas v on v.id = i.venda_id where i.produto_id = p.id) as ultima
    from public.produtos p where p.loja_id = p_loja and p.ativo)
  select 'falta'::text, st.id, st.nome, st.unidade, st.qtd from st where st.qtd <= 0
  union all
  select 'validade'::text, st.id, st.nome, st.unidade, (st.validade - v_hoje)::numeric from st
    where st.qtd > 0 and st.validade is not null and st.validade <= v_hoje + p_dias_validade
  union all
  select 'parado'::text, st.id, st.nome, st.unidade,
         (v_hoje - ((coalesce(st.ultima, st.criado_em)) at time zone 'Africa/Luanda')::date)::numeric
    from st where v_papel = 'dono' and st.qtd > 0
      and coalesce(st.ultima, st.criado_em) < p_agora - make_interval(days => p_dias_parado)
  order by 1, 5;
end $$;

do $$ declare f text; begin
  foreach f in array array[
    'dashboard_resumo(uuid, timestamptz)', 'relatorio_mes(uuid, timestamptz)',
    'top_produtos_lucro(uuid, timestamptz, int)', 'produtos_sem_custo(uuid)',
    'alertas_loja(uuid, timestamptz, int, int)'] loop
    execute format('revoke execute on function public.%s from public, anon', f);
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
end $$;
