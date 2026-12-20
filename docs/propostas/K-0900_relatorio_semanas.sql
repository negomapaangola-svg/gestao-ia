-- PROPOSTA (NAO APLICADA). Sessao K. Requer aprovacao explicita do Dono antes de aplicar em producao.
-- So leitura: nao altera tabelas. Semanas do mes corrente (Africa/Luanda): Sem1 = dias 1-7, Sem2 = 8-14, Sem3 = 15-21, Sem4 = 22 ate ao fim do mes.
-- Mesmas regras de relatorio_mes: itens com custo_unitario > 0 entram no lucro; despesas = saidas do Caixa via f_ler_despesas.
-- A soma das 4 semanas coincide com relatorio_mes (vendas, despesas e lucro).
create or replace function public.relatorio_semanas(p_loja uuid, p_agora timestamptz default now())
returns table (semana int, vendas numeric, lucro numeric, despesas numeric)
language plpgsql stable security definer set search_path = '' as $$
declare
  v_ini date := date_trunc('month', (p_agora at time zone 'Africa/Luanda'))::date;
  v_fim timestamptz := ((v_ini + interval '1 month')::timestamp at time zone 'Africa/Luanda');
begin
  if (select auth.uid()) is null or public.papel_na_loja(p_loja) is distinct from 'dono' then
    raise exception 'Apenas o Dono ve os Relatorios' using errcode = '42501';
  end if;
  return query
  with s as (
    select g as n,
           ((v_ini + (g - 1) * 7)::timestamp at time zone 'Africa/Luanda') as de,
           case when g = 4 then v_fim else ((v_ini + g * 7)::timestamp at time zone 'Africa/Luanda') end as ate
    from generate_series(1, 4) g)
  select s.n,
    (select coalesce(sum(v.total), 0) from public.vendas v where v.loja_id = p_loja and v.criado_em >= s.de and v.criado_em < s.ate)::numeric,
    ((select coalesce(sum(round(i.quantidade * i.preco_unitario, 2) - round(i.quantidade * i.custo_unitario, 2)) filter (where i.custo_unitario > 0), 0)
        from public.itens_venda i join public.vendas v on v.id = i.venda_id
        where v.loja_id = p_loja and v.criado_em >= s.de and v.criado_em < s.ate)
      - public.f_ler_despesas(p_loja, s.de, s.ate))::numeric,
    public.f_ler_despesas(p_loja, s.de, s.ate)::numeric
  from s order by s.n;
end $$;
revoke execute on function public.relatorio_semanas(uuid, timestamptz) from public, anon;
grant execute on function public.relatorio_semanas(uuid, timestamptz) to authenticated;
