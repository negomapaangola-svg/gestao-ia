-- 1108_estado_mercadorias (antes 1104). Sessao H. NAO aplicada em producao (aguarda aprovacao do Dono).
-- Depende de 0700_definicoes_loja (Sessao G), ja aplicada em producao. So leitura: sem tabelas novas, sem escrita.
-- Fuso Africa/Luanda. Dono, Caixa e Armazem leem. A margem e o estado Parado so saem para o Dono;
-- para os outros papeis vem nulos, calculados no servidor (nao escondidos no ecra).

create or replace function public.estado_mercadorias(p_loja uuid, p_agora timestamptz default now())
returns table (
  produto_id uuid,
  nome text,
  unidade text,
  preco_venda numeric,
  validade date,
  dias_validade integer,
  stock_total numeric,
  stock_por_armazem jsonb,
  falta boolean,
  validade_proxima boolean,
  parado boolean,
  dias_parado integer,
  margem_pct numeric
)
language plpgsql stable security definer set search_path = '' as $$
declare
  v_papel text := public.papel_na_loja(p_loja);
  v_hoje date := (p_agora at time zone 'Africa/Luanda')::date;
  v_parado integer;
  v_validade integer;
begin
  if (select auth.uid()) is null or v_papel is null or v_papel not in ('dono','caixa','armazem') then
    raise exception 'Sem permissao' using errcode = '42501';
  end if;

  select coalesce(d.dias_parado, 30), coalesce(d.dias_validade, 30)
    into v_parado, v_validade
    from (select 1) x left join public.definicoes_loja d on d.loja_id = p_loja;

  return query
  with st as (
    select p.id, p.nome, p.unidade, p.preco_venda, p.preco_custo, p.validade, p.criado_em,
           coalesce((select sum(s.quantidade) from public.stock_armazem s where s.produto_id = p.id), 0) as qtd,
           coalesce((select jsonb_object_agg(s.armazem_id::text, s.quantidade) from public.stock_armazem s where s.produto_id = p.id), '{}'::jsonb) as por_armazem,
           (select max(v.criado_em) from public.itens_venda i join public.vendas v on v.id = i.venda_id where i.produto_id = p.id) as ultima
    from public.produtos p
    where p.loja_id = p_loja and p.ativo
  )
  select st.id, st.nome, st.unidade, st.preco_venda, st.validade,
         case when st.validade is null then null else (st.validade - v_hoje)::integer end,
         st.qtd, st.por_armazem,
         (st.qtd <= 0),
         (st.validade is not null and st.qtd > 0 and st.validade <= v_hoje + v_validade),
         case when v_papel = 'dono' then (st.qtd > 0 and coalesce(st.ultima, st.criado_em) < p_agora - make_interval(days => v_parado)) else null end,
         case when v_papel = 'dono' and st.qtd > 0 then (v_hoje - (coalesce(st.ultima, st.criado_em) at time zone 'Africa/Luanda')::date)::integer else null end,
         case when v_papel = 'dono' and st.preco_venda > 0 and st.preco_custo > 0
              then round((st.preco_venda - st.preco_custo) / st.preco_venda * 100, 1) else null end
  from st
  order by st.nome;
end $$;

revoke execute on function public.estado_mercadorias(uuid, timestamptz) from public, anon;
grant execute on function public.estado_mercadorias(uuid, timestamptz) to authenticated;

-- Reversao: drop function public.estado_mercadorias(uuid, timestamptz);
