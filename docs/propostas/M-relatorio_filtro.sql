-- PROPOSTA (NAO APLICADA). Sessao M. Requer aprovacao explicita do Dono antes de aplicar em producao.
-- So leitura: nao altera tabelas. Numero da migracao por atribuir pelo Dono (ver M-relatorio_filtro.md).
-- Serve o filtro dos Relatorios: unidade (dia, mes, ano) + periodos escolhidos (Africa/Luanda).
--   Varias selecoes: um ponto por periodo escolhido (dia = DD/MM, mes = Mmm/AA, ano = AAAA).
--   Uma so selecao: detalhe interno, como hoje:
--     dia -> 8 blocos de 3 horas; mes -> Sem1..Sem4 (Sem1 dias 1-7, ..., Sem4 dia 22 ao fim); ano -> 12 meses.
-- Periodos ou blocos que ainda nao comecaram devolvem NULL (nunca zeros falsos).
-- Mesmas regras de relatorio_mes: itens com custo_unitario > 0 entram no lucro; despesas = saidas do Caixa
-- via f_ler_despesas. Lucro = Venda - Custo - Despesas. So o Dono.
-- Limites por pedido: 31 dias, 24 meses ou 10 anos.
create or replace function public.relatorio_filtro(p_loja uuid, p_unidade text, p_datas date[], p_agora timestamptz default now())
returns table (ordem int, rotulo text, inicio date, vendas numeric, lucro numeric, despesas numeric)
language plpgsql stable security definer set search_path = '' as $$
declare
  v_meses text[] := array['Jan','Fev','Mar','Abr','Mai','Jun','Jul','Ago','Set','Out','Nov','Dez'];
  v_max int;
begin
  if (select auth.uid()) is null or public.papel_na_loja(p_loja) is distinct from 'dono' then
    raise exception 'Apenas o Dono ve os Relatorios' using errcode = '42501';
  end if;
  if p_unidade is null or p_unidade not in ('dia', 'mes', 'ano') then
    raise exception 'Unidade invalida' using errcode = '22023';
  end if;
  v_max := case p_unidade when 'dia' then 31 when 'mes' then 24 else 10 end;
  if p_datas is null or cardinality(p_datas) = 0 or cardinality(p_datas) > v_max then
    raise exception 'Selecao invalida' using errcode = '22023';
  end if;
  return query
  with sel as (
    select distinct (case p_unidade
             when 'dia' then d
             when 'mes' then date_trunc('month', d::timestamp)::date
             else date_trunc('year', d::timestamp)::date end) as ini
    from unnest(p_datas) d where d is not null
  ), tot as (
    select count(*) as n from sel
  ), b as (
    select (row_number() over (order by s.ini))::int as o,
           case p_unidade
             when 'dia' then to_char(s.ini, 'DD/MM')
             when 'mes' then v_meses[extract(month from s.ini)::int] || '/' || to_char(s.ini, 'YY')
             else to_char(s.ini, 'YYYY') end as r,
           s.ini as i,
           (s.ini::timestamp at time zone 'Africa/Luanda') as de,
           ((s.ini + case p_unidade when 'dia' then interval '1 day' when 'mes' then interval '1 month' else interval '1 year' end)::timestamp at time zone 'Africa/Luanda') as ate
    from sel s, tot where tot.n > 1
    union all
    select k + 1, to_char(k * 3, 'FM00') || 'h', s.ini,
           ((s.ini::timestamp + k * interval '3 hours') at time zone 'Africa/Luanda'),
           ((s.ini::timestamp + (k + 1) * interval '3 hours') at time zone 'Africa/Luanda')
    from sel s, tot, generate_series(0, 7) k where tot.n = 1 and p_unidade = 'dia'
    union all
    select g, 'Sem' || g, (s.ini + (g - 1) * 7),
           ((s.ini + (g - 1) * 7)::timestamp at time zone 'Africa/Luanda'),
           ((case when g = 4 then (s.ini + interval '1 month')::date else s.ini + g * 7 end)::timestamp at time zone 'Africa/Luanda')
    from sel s, tot, generate_series(1, 4) g where tot.n = 1 and p_unidade = 'mes'
    union all
    select m, v_meses[m], (s.ini + (m - 1) * interval '1 month')::date,
           ((s.ini + (m - 1) * interval '1 month')::timestamp at time zone 'Africa/Luanda'),
           ((s.ini + m * interval '1 month')::timestamp at time zone 'Africa/Luanda')
    from sel s, tot, generate_series(1, 12) m where tot.n = 1 and p_unidade = 'ano'
  )
  select b.o, b.r, b.i,
         case when b.de > p_agora then null else x.v end,
         case when b.de > p_agora then null else x.l - x.d end,
         case when b.de > p_agora then null else x.d end
  from b cross join lateral (
    select (select coalesce(sum(v.total), 0) from public.vendas v
              where v.loja_id = p_loja and v.criado_em >= b.de and v.criado_em < b.ate)::numeric as v,
           (select coalesce(sum(round(i.quantidade * i.preco_unitario, 2) - round(i.quantidade * i.custo_unitario, 2)) filter (where i.custo_unitario > 0), 0)
              from public.itens_venda i join public.vendas v on v.id = i.venda_id
              where v.loja_id = p_loja and v.criado_em >= b.de and v.criado_em < b.ate)::numeric as l,
           public.f_ler_despesas(p_loja, b.de, b.ate)::numeric as d
  ) x
  order by b.o;
end $$;
revoke execute on function public.relatorio_filtro(uuid, text, date[], timestamptz) from public, anon;
grant execute on function public.relatorio_filtro(uuid, text, date[], timestamptz) to authenticated;

-- Primeira data com atividade da loja (vendas ou saidas do Caixa), em Africa/Luanda.
-- Serve o segundo seletor: so oferece periodos desde esta data ate hoje. Devolve NULL se nao houver atividade.
create or replace function public.relatorio_inicio(p_loja uuid)
returns date
language plpgsql stable security definer set search_path = '' as $$
begin
  if (select auth.uid()) is null or public.papel_na_loja(p_loja) is distinct from 'dono' then
    raise exception 'Apenas o Dono ve os Relatorios' using errcode = '42501';
  end if;
  return least(
    (select min(v.criado_em at time zone 'Africa/Luanda')::date from public.vendas v where v.loja_id = p_loja),
    (select min(c.criado_em at time zone 'Africa/Luanda')::date from public.caixa_movimentos c where c.loja_id = p_loja and c.origem = 'saida')
  );
end $$;
revoke execute on function public.relatorio_inicio(uuid) from public, anon;
grant execute on function public.relatorio_inicio(uuid) to authenticated;

-- Validacao prevista (so em base de teste, com dados de teste; nada em producao):
--   1) Mes corrente, uma selecao: a soma dos 4 pontos = relatorio_mes (vendas, lucro, despesas).
--   2) Dia de hoje, uma selecao: a soma dos 8 blocos = relatorio_dia.
--   3) Dois meses: um ponto por mes; cada ponto = relatorio_mes desse mes.
--   4) Ano corrente: os meses futuros devolvem NULL.
--   5) Papel caixa ou armazem, sem sessao e loja de outra conta: erro 42501.
--   6) Unidade invalida, lista vazia e acima do limite: erro 22023.
