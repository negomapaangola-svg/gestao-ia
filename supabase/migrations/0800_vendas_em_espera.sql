-- Sessão H: rascunhos privados por operador e loja, acessíveis em qualquer aparelho.
create table public.vendas_em_espera (
  id uuid primary key default gen_random_uuid(),
  loja_id uuid not null references public.lojas(id) on delete cascade,
  criado_por uuid not null references auth.users(id),
  itens jsonb not null,
  revisao integer not null default 1 check (revisao > 0),
  atualizado_em timestamptz not null default now(),
  resultado jsonb,
  check (jsonb_typeof(itens) = 'array' and jsonb_array_length(itens) between 1 and 200 and octet_length(itens::text) <= 65536)
);
create index vendas_em_espera_operador on public.vendas_em_espera (loja_id, criado_por, atualizado_em desc) where resultado is null;
alter table public.vendas_em_espera enable row level security;
revoke all on public.vendas_em_espera from public, anon, authenticated;
grant select on public.vendas_em_espera to authenticated;
create policy vendas_em_espera_proprias on public.vendas_em_espera for select to authenticated using (
  criado_por = (select auth.uid()) and public.e_membro(loja_id) and public.papel_na_loja(loja_id) in ('dono','caixa')
);

create function public.guardar_venda_em_espera(p_loja uuid, p_id uuid, p_revisao integer, p_itens jsonb)
returns integer language plpgsql security definer set search_path = '' as $$
declare v_uid uuid := auth.uid(); v_revisao integer;
begin
  if v_uid is null or not coalesce(public.papel_na_loja(p_loja) in ('dono','caixa'), false) then
    raise exception 'Sem permissao para vender nesta loja';
  end if;
  if p_id is null or p_revisao is null or p_revisao < 0 then raise exception 'Rascunho invalido'; end if;
  if p_revisao = 0 then
    insert into public.vendas_em_espera (id, loja_id, criado_por, itens) values (p_id, p_loja, v_uid, p_itens)
    on conflict (id) do nothing returning revisao into v_revisao;
  else
    update public.vendas_em_espera set itens = p_itens, revisao = revisao + 1, atualizado_em = now()
    where id = p_id and loja_id = p_loja and criado_por = v_uid and revisao = p_revisao and resultado is null
    returning revisao into v_revisao;
  end if;
  if v_revisao is null then raise exception 'Venda em espera indisponivel ou alterada; atualize a lista'; end if;
  return v_revisao;
end; $$;

create function public.confirmar_venda_em_espera(p_loja uuid, p_id uuid, p_revisao integer, p_pagamentos jsonb, p_cliente uuid default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_uid uuid := auth.uid(); v_rascunho public.vendas_em_espera%rowtype; v_resultado jsonb;
begin
  if v_uid is null or not coalesce(public.papel_na_loja(p_loja) in ('dono','caixa'), false) then
    raise exception 'Sem permissao para vender nesta loja';
  end if;
  select * into v_rascunho from public.vendas_em_espera
  where id = p_id and loja_id = p_loja and criado_por = v_uid for update;
  if not found or p_revisao is distinct from v_rascunho.revisao then
    raise exception 'Venda em espera indisponivel ou alterada; atualize a lista';
  end if;
  if v_rascunho.resultado is not null then return v_rascunho.resultado; end if;
  v_resultado := public.confirmar_venda(p_loja, v_rascunho.itens, p_pagamentos, p_cliente);
  update public.vendas_em_espera set resultado = v_resultado, atualizado_em = now() where id = p_id;
  return v_resultado;
end; $$;

revoke all on function public.guardar_venda_em_espera(uuid, uuid, integer, jsonb), public.confirmar_venda_em_espera(uuid, uuid, integer, jsonb, uuid) from public, anon, authenticated;
grant execute on function public.guardar_venda_em_espera(uuid, uuid, integer, jsonb), public.confirmar_venda_em_espera(uuid, uuid, integer, jsonb, uuid) to authenticated;
