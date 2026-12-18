-- Sessão H: leitura de Caixa fechado, Pagamentos de Clientes e Total a receber para Dashboard e Relatórios.
-- Aplicada em produção em 2026-12-18. Só leitura; Pagamentos de Clientes nunca contam como venda nem entram no lucro.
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
  if (select auth.uid()) is null or v_papel is null or v_papel not in ('dono','caixa') then
    raise exception 'Sem permissao' using errcode = '42501';
  end if;
  return query select
    public.f_ler_caixa_fechado(p_loja, v_dia),
    public.f_ler_pagamentos_clientes(p_loja, v_de, v_de + interval '1 day'),
    case when v_papel = 'dono' then public.f_ler_pagamentos_clientes(p_loja, v_mes_de, v_mes_ate) end,
    public.f_ler_total_a_receber(p_loja);
end $$;
revoke execute on function public.resumo_extra(uuid, timestamptz) from public, anon;
grant execute on function public.resumo_extra(uuid, timestamptz) to authenticated;

-- Reversao: drop function public.resumo_extra(uuid, timestamptz);
