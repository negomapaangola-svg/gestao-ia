-- 0601_ligar_caixa_fiados (aplicada no Supabase Gestao IA). Liga as leituras isoladas da Sessao F a D e E.
create or replace function public.f_ler_despesas(p_loja uuid, p_de timestamptz, p_ate timestamptz)
returns numeric language sql stable security definer set search_path = '' as $$
  select coalesce(sum(m.valor), 0)::numeric from public.caixa_movimentos m
  where m.loja_id = p_loja and m.origem = 'saida' and m.criado_em >= p_de and m.criado_em < p_ate $$;
create or replace function public.f_ler_caixa_fechado(p_loja uuid, p_dia date)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.fecho_caixa f where f.loja_id = p_loja and f.data = p_dia and f.reaberto_em is null) $$;
create or replace function public.f_ler_pagamentos_clientes(p_loja uuid, p_de timestamptz, p_ate timestamptz)
returns numeric language sql stable security definer set search_path = '' as $$
  select coalesce(sum(m.valor), 0)::numeric from public.caixa_movimentos m
  where m.loja_id = p_loja and m.origem = 'recebimento_cliente' and m.criado_em >= p_de and m.criado_em < p_ate $$;
create or replace function public.f_ler_total_a_receber(p_loja uuid)
returns numeric language sql stable security definer set search_path = '' as $$ select public.total_a_receber(p_loja)::numeric $$;
