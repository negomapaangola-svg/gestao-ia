-- 1105_dashboard_armazem. JA APLICADA em producao a 2026-12-23 (backup confirmado). Este ficheiro regista o que ja la esta; nao reaplicar.
-- O Armazem passa a ler o Dashboard como o Caixa: vendas de hoje, caixa em dinheiro, caixa fechado,
-- pagamentos de clientes de hoje e total a receber. Lucro continua so para o Dono (lucro_hoje fica nulo).
-- dashboard_resumo parte do corpo que esta em PRODUCAO (lido a 2026-12-23): inclui o desconto das despesas
-- no lucro do Dono, que a 0600 do repositorio nao tem. So muda a verificacao do papel.
-- resumo_extra: corpo igual ao da 0802 (e ao de producao); so muda a verificacao do papel.
-- O Armazem NAO ganha acesso a Clientes: total_a_receber e fiado_clientes continuam so Dono e Caixa.

create or replace function public.dashboard_resumo(p_loja uuid, p_agora timestamptz default now())
returns table (vendas_hoje numeric, lucro_hoje numeric, caixa numeric, vendas_sem_custo numeric)
language plpgsql stable security definer set search_path = '' as $$
declare
  v_papel text := public.papel_na_loja(p_loja);
  v_de timestamptz := (((p_agora at time zone 'Africa/Luanda')::date)::timestamp at time zone 'Africa/Luanda');
  v_ate timestamptz := v_de + interval '1 day';
  v_vendas numeric; v_lucro numeric; v_sem numeric; v_caixa numeric;
begin
  if (select auth.uid()) is null or v_papel is null or v_papel not in ('dono','caixa','armazem') then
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
    v_lucro := v_lucro - public.f_ler_despesas(p_loja, v_de, v_ate);
  end if;
  return query select v_vendas, v_lucro, v_caixa, v_sem;
end $$;

create or replace function public.resumo_extra(p_loja uuid, p_agora timestamptz default now())
returns table (caixa_fechado boolean, pagamentos_clientes_hoje numeric, pagamentos_clientes_mes numeric, total_a_receber numeric)
language plpgsql stable security definer set search_path = '' as $$
declare
  v_papel text := public.papel_na_loja(p_loja);
  v_dia date := (p_agora at time zone 'Africa/Luanda')::date;
  v_de timestamptz := ((v_dia)::timestamp at time zone 'Africa/Luanda');
  v_mes_de timestamptz := ((date_trunc('month', (p_agora at time zone 'Africa/Luanda'))::date)::timestamp at time zone 'Africa/Luanda');
  v_mes_ate timestamptz := ((date_trunc('month', (p_agora at time zone 'Africa/Luanda'))::date + interval '1 month')::timestamp at time zone 'Africa/Luanda');
begin
  if (select auth.uid()) is null or v_papel is null or v_papel not in ('dono','caixa','armazem') then
    raise exception 'Sem permissao' using errcode = '42501';
  end if;
  return query select
    public.f_ler_caixa_fechado(p_loja, v_dia),
    public.f_ler_pagamentos_clientes(p_loja, v_de, v_de + interval '1 day'),
    case when v_papel = 'dono' then public.f_ler_pagamentos_clientes(p_loja, v_mes_de, v_mes_ate) end,
    public.f_ler_total_a_receber(p_loja);
end $$;

-- A 0601 ligava f_ler_total_a_receber a total_a_receber, que exige Dono ou Caixa e falha para o Armazem.
-- Aqui o total e somado directamente (mesma conta de fiado_clientes: fiado menos recebimentos, so clientes com falta > 0).
-- Continua sem execute para authenticated e anon: so resumo_extra a chama, e ja verifica o papel.
create or replace function public.f_ler_total_a_receber(p_loja uuid)
returns numeric language sql stable security definer set search_path = '' as $$
  select coalesce(sum(t.deve - coalesce(r.pago, 0)), 0)::numeric
  from (
    select v.cliente_id, sum(pv.valor) as deve
    from public.pagamentos_venda pv join public.vendas v on v.id = pv.venda_id
    where pv.metodo = 'fiado' and pv.loja_id = p_loja and v.cliente_id is not null
    group by v.cliente_id
  ) t
  join public.clientes c on c.id = t.cliente_id and c.loja_id = p_loja
  left join (
    select rf.cliente_id, sum(rf.valor) as pago
    from public.recebimentos_fiado rf where rf.loja_id = p_loja group by rf.cliente_id
  ) r on r.cliente_id = t.cliente_id
  where t.deve - coalesce(r.pago, 0) > 0
$$;

-- create or replace preserva os grants (authenticated; sem public nem anon; f_ler_* sem execute).
-- Reversao: recriar dashboard_resumo (so 'dono','caixa') e resumo_extra (so 'dono','caixa') e f_ler_total_a_receber (select public.total_a_receber(p_loja)::numeric).
