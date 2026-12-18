-- Sessao H: editar produto, transferir stock, lista de compras. Aplicada em producao em 2026-12-18.
create or replace function public.editar_produto(p_produto uuid, p_nome text, p_unidade text, p_preco_venda numeric, p_validade date)
returns void language plpgsql security definer set search_path = '' as $$
declare v_loja uuid;
begin
  select loja_id into v_loja from public.produtos where id = p_produto;
  if v_loja is null then raise exception 'Produto invalido' using errcode='22023'; end if;
  if (select auth.uid()) is null or coalesce(public.papel_na_loja(v_loja),'') not in ('dono','armazem') then
    raise exception 'Sem permissao' using errcode='42501'; end if;
  if btrim(coalesce(p_nome,'')) = '' or btrim(coalesce(p_unidade,'')) = '' then
    raise exception 'Nome e unidade obrigatorios' using errcode='23502'; end if;
  if p_preco_venda is null or p_preco_venda < 0 then
    raise exception 'Preco de venda invalido' using errcode='22023'; end if;
  update public.produtos set nome = btrim(p_nome), unidade = btrim(p_unidade), preco_venda = p_preco_venda, validade = p_validade
    where id = p_produto and loja_id = v_loja;
end $$;

create or replace function public.transferir_stock(p_produto uuid, p_origem uuid, p_destino uuid, p_quantidade numeric)
returns void language plpgsql security definer set search_path = '' as $$
declare v_loja uuid; v_loja_o uuid; v_loja_d uuid; v_atual numeric;
begin
  select loja_id into v_loja from public.produtos where id = p_produto;
  select loja_id into v_loja_o from public.armazens where id = p_origem;
  select loja_id into v_loja_d from public.armazens where id = p_destino;
  if v_loja is null or v_loja_o is distinct from v_loja or v_loja_d is distinct from v_loja then
    raise exception 'Produto ou armazem invalido' using errcode='22023'; end if;
  if (select auth.uid()) is null or coalesce(public.papel_na_loja(v_loja),'') not in ('dono','armazem') then
    raise exception 'Sem permissao' using errcode='42501'; end if;
  if p_origem = p_destino then raise exception 'Origem e destino iguais' using errcode='22023'; end if;
  if p_quantidade is null or p_quantidade <= 0 then raise exception 'Quantidade invalida' using errcode='22023'; end if;
  select quantidade into v_atual from public.stock_armazem where produto_id = p_produto and armazem_id = p_origem for update;
  if v_atual is null or v_atual < p_quantidade then raise exception 'Stock insuficiente na origem' using errcode='22023'; end if;
  update public.stock_armazem set quantidade = quantidade - p_quantidade where produto_id = p_produto and armazem_id = p_origem;
  insert into public.stock_armazem (produto_id, armazem_id, loja_id, quantidade) values (p_produto, p_destino, v_loja, p_quantidade)
    on conflict (produto_id, armazem_id) do update set quantidade = public.stock_armazem.quantidade + excluded.quantidade;
end $$;

create or replace function public.lista_compras(p_loja uuid, p_limite numeric default 5)
returns table (produto_id uuid, nome text, unidade text, stock_total numeric, preco_custo numeric)
language plpgsql stable security definer set search_path = '' as $$
begin
  if (select auth.uid()) is null or coalesce(public.papel_na_loja(p_loja),'') not in ('dono','armazem') then
    raise exception 'Sem permissao' using errcode='42501'; end if;
  return query
    select p.id, p.nome, p.unidade, coalesce(sum(s.quantidade),0)::numeric, p.preco_custo
    from public.produtos p left join public.stock_armazem s on s.produto_id = p.id
    where p.loja_id = p_loja
    group by p.id, p.nome, p.unidade, p.preco_custo
    having coalesce(sum(s.quantidade),0) <= greatest(p_limite,0)
    order by 4 asc, 2 asc limit 50;
end $$;

revoke execute on function public.editar_produto(uuid,text,text,numeric,date) from public, anon;
revoke execute on function public.transferir_stock(uuid,uuid,uuid,numeric) from public, anon;
revoke execute on function public.lista_compras(uuid,numeric) from public, anon;
grant execute on function public.editar_produto(uuid,text,text,numeric,date) to authenticated;
grant execute on function public.transferir_stock(uuid,uuid,uuid,numeric) to authenticated;
grant execute on function public.lista_compras(uuid,numeric) to authenticated;

-- Reversao: drop function public.editar_produto(uuid,text,text,numeric,date); drop function public.transferir_stock(uuid,uuid,uuid,numeric); drop function public.lista_compras(uuid,numeric);
