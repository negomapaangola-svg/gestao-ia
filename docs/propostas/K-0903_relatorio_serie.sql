-- PROPOSTA (NAO APLICADA). Sessao K. Requer aprovacao explicita do Dono antes de aplicar em producao.
-- So leitura: nao altera tabelas. Serie para os graficos conforme o periodo escolhido (Africa/Luanda):
--   'mes'    : Sem1..Sem4 do mes corrente (Sem1 dias 1-7, ..., Sem4 dia 22 ao fim do mes)
--   'semana' : um ponto por dia da semana (bloco Sem1..Sem4) que contem hoje
--   'dia'    : hoje em 8 blocos de 3 horas (00h, 03h, ..., 21h)
-- Blocos que ainda nao comecaram devolvem NULL (nunca zeros falsos). Mesmas regras de relatorio_mes:
-- itens com custo_unitario > 0 entram no lucro; despesas = saidas do Caixa via f_ler_despesas.
-- A soma dos pontos de cada periodo coincide com relatorio_mes, relatorio_semanas e relatorio_dia.
create or replace function public.relatorio_serie(p_loja uuid, p_modo text, p_agora timestamptz default now())
returns table (ordem int, rotulo text, vendas numeric, lucro numeric, despesas numeric)
language plpgsql stable security definer set search_path = '' as $$
declare
  v_hoje date := (p_agora at time zone 'Africa/Luanda')::date;
  v_ini date := date_trunc('month', v_hoje::timestamp)::date;
  v_fim date := (v_ini + interval '1 month')::date;
  v_idx int := least(ceil(extract(day from v_hoje) / 7.0)::int, 4);
  v_s0 date := v_ini + (v_idx - 1) * 7;
  v_e0 date := case when v_idx = 4 then v_fim else v_ini + v_idx * 7 end;
begin
  if (select auth.uid()) is null or public.papel_na_loja(p_loja) is distinct from 'dono' then
    raise exception 'Apenas o Dono ve os Relatorios' using errcode = '42501';
  end if;
  if p_modo not in ('dia', 'semana', 'mes') then
    raise exception 'Modo invalido' using errcode = '22023';
  end if;
  return query
  with b as (
    select g as o, 'Sem' || g as r,
           ((v_ini + (g - 1) * 7)::timestamp at time zone 'Africa/Luanda') as de,
           ((case when g = 4 then v_fim else v_ini + g * 7 end)::timestamp at time zone 'Africa/Luanda') as ate
    from generate_series(1, 4) g where p_modo = 'mes'
    union all
    select (d::date - v_s0 + 1)::int, to_char(d, 'DD'),
           (d::date::timestamp at time zone 'Africa/Luanda'),
           ((d::date + 1)::timestamp at time zone 'Africa/Luanda')
    from generate_series(v_s0::timestamp, (v_e0 - 1)::timestamp, interval '1 day') d where p_modo = 'semana'
    union all
    select k + 1, to_char(k * 3, 'FM00') || 'h',
           ((v_hoje::timestamp + k * interval '3 hours') at time zone 'Africa/Luanda'),
           ((v_hoje::timestamp + (k + 1) * interval '3 hours') at time zone 'Africa/Luanda')
    from generate_series(0, 7) k where p_modo = 'dia'
  )
  select b.o, b.r,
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
revoke execute on function public.relatorio_serie(uuid, text, timestamptz) from public, anon;
grant execute on function public.relatorio_serie(uuid, text, timestamptz) to authenticated;
