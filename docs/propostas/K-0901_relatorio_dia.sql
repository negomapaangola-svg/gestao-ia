-- PROPOSTA (NAO APLICADA). Sessao K. Requer aprovacao explicita do Dono antes de aplicar em producao.
-- So leitura: nao altera tabelas. Dia = hoje em Africa/Luanda. Mesmas regras de relatorio_mes:
-- itens com custo_unitario > 0 entram no lucro; despesas = saidas do Caixa via f_ler_despesas; Lucro = Venda - Custo - Despesas.
create or replace function public.relatorio_dia(p_loja uuid, p_agora timestamptz default now())
returns table (vendas numeric, lucro numeric, despesas numeric)
language plpgsql stable security definer set search_path = '' as $$
declare
  v_de timestamptz := (((p_agora at time zone 'Africa/Luanda')::date)::timestamp at time zone 'Africa/Luanda');
  v_ate timestamptz := v_de + interval '1 day';
  v_vendas numeric; v_itens numeric; v_desp numeric;
begin
  if (select auth.uid()) is null or public.papel_na_loja(p_loja) is distinct from 'dono' then
    raise exception 'Apenas o Dono ve os Relatorios' using errcode = '42501';
  end if;
  select coalesce(sum(v.total), 0) into v_vendas from public.vendas v
    where v.loja_id = p_loja and v.criado_em >= v_de and v.criado_em < v_ate;
  select coalesce(sum(round(i.quantidade * i.preco_unitario, 2) - round(i.quantidade * i.custo_unitario, 2)) filter (where i.custo_unitario > 0), 0)
    into v_itens
    from public.itens_venda i join public.vendas v on v.id = i.venda_id
    where v.loja_id = p_loja and v.criado_em >= v_de and v.criado_em < v_ate;
  v_desp := public.f_ler_despesas(p_loja, v_de, v_ate);
  return query select v_vendas, v_itens - v_desp, v_desp;
end $$;
revoke execute on function public.relatorio_dia(uuid, timestamptz) from public, anon;
grant execute on function public.relatorio_dia(uuid, timestamptz) to authenticated;
