alter table public.itens_venda add constraint itens_venda_produto_id_fkey foreign key (produto_id) references public.produtos(id);

create or replace function public.confirmar_venda(p_loja uuid, p_itens jsonb, p_pagamentos jsonb, p_cliente uuid default null)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_papel text;
  v_item record;
  v_prod record;
  v_stock numeric;
  v_q numeric(14,3);
  v_total numeric(14,2) := 0;
  v_din numeric(14,2) := 0;
  v_tpa numeric(14,2) := 0;
  v_tra numeric(14,2) := 0;
  v_fia numeric(14,2) := 0;
  v_pag record;
  v_troco numeric(14,2);
  v_liq numeric(14,2);
  v_venda uuid;
begin
  if v_uid is null then raise exception 'Sem sessao iniciada'; end if;
  v_papel := public.papel_na_loja(p_loja);
  if v_papel is null or v_papel not in ('dono','caixa') then
    raise exception 'Sem permissao para vender nesta loja';
  end if;
  if p_itens is null or jsonb_typeof(p_itens) <> 'array' or jsonb_array_length(p_itens) = 0 then
    raise exception 'A venda nao tem itens';
  end if;
  if p_pagamentos is null or jsonb_typeof(p_pagamentos) <> 'array' then
    raise exception 'Pagamentos invalidos';
  end if;
  if p_cliente is not null and not exists (select 1 from public.clientes c where c.id = p_cliente and c.loja_id = p_loja) then
    raise exception 'Cliente nao pertence a esta loja';
  end if;

  for v_pag in select * from jsonb_to_recordset(p_pagamentos) as x(metodo text, valor numeric) loop
    if v_pag.metodo is null or v_pag.metodo not in ('dinheiro','tpa','transferencia','fiado') then
      raise exception 'Metodo de pagamento invalido: %', coalesce(v_pag.metodo, 'nulo');
    end if;
    if v_pag.valor is null or v_pag.valor < 0 then raise exception 'Valor de pagamento invalido'; end if;
    if v_pag.metodo = 'dinheiro' then v_din := v_din + round(v_pag.valor, 2);
    elsif v_pag.metodo = 'tpa' then v_tpa := v_tpa + round(v_pag.valor, 2);
    elsif v_pag.metodo = 'transferencia' then v_tra := v_tra + round(v_pag.valor, 2);
    else v_fia := v_fia + round(v_pag.valor, 2);
    end if;
  end loop;

  if v_fia > 0 and p_cliente is null then
    raise exception 'Fiado exige um cliente';
  end if;

  insert into public.vendas (loja_id, cliente_id, total, criado_por)
  values (p_loja, p_cliente, 0, v_uid) returning id into v_venda;

  for v_item in
    select * from jsonb_to_recordset(p_itens) as x(produto_id uuid, armazem_id uuid, quantidade numeric)
    order by x.produto_id, x.armazem_id
  loop
    if v_item.produto_id is null or v_item.armazem_id is null or v_item.quantidade is null or v_item.quantidade <= 0 then
      raise exception 'Item invalido';
    end if;
    select p.id, p.nome, p.unidade, p.preco_venda, p.preco_custo, p.ativo into v_prod
      from public.produtos p where p.id = v_item.produto_id and p.loja_id = p_loja;
    if not found then raise exception 'Produto nao encontrado nesta loja'; end if;
    if not v_prod.ativo then raise exception 'Produto inativo: %', v_prod.nome; end if;
    if not exists (select 1 from public.armazens a where a.id = v_item.armazem_id and a.loja_id = p_loja) then
      raise exception 'Armazem nao pertence a esta loja';
    end if;
    if v_prod.unidade = 'pcs' and v_item.quantidade <> trunc(v_item.quantidade) then
      raise exception 'Produto % vende-se em pcs: so aceita quantidades inteiras', v_prod.nome;
    end if;
    if v_item.quantidade <> round(v_item.quantidade, 3) then
      raise exception 'Quantidade com demasiadas casas decimais';
    end if;
    v_q := v_item.quantidade;

    select s.quantidade into v_stock from public.stock_armazem s
      where s.produto_id = v_item.produto_id and s.armazem_id = v_item.armazem_id and s.loja_id = p_loja
      for update;
    if not found or v_stock < v_q then
      raise exception 'Stock insuficiente de % (disponivel: %, pedido: %)', v_prod.nome, coalesce(v_stock, 0), v_q;
    end if;
    update public.stock_armazem set quantidade = quantidade - v_q
      where produto_id = v_item.produto_id and armazem_id = v_item.armazem_id and loja_id = p_loja;

    insert into public.itens_venda (loja_id, venda_id, produto_id, armazem_id, quantidade, preco_unitario, custo_unitario)
    values (p_loja, v_venda, v_item.produto_id, v_item.armazem_id, v_q, v_prod.preco_venda, v_prod.preco_custo);
    v_total := v_total + round(v_q * v_prod.preco_venda, 2);
  end loop;

  if v_tpa + v_tra + v_fia > v_total then
    raise exception 'TPA, transferencia e fiado nao podem exceder o total';
  end if;
  if v_din + v_tpa + v_tra + v_fia < v_total then
    raise exception 'Pagamento insuficiente: faltam % Kz', (v_total - v_din - v_tpa - v_tra - v_fia);
  end if;
  v_troco := v_din + v_tpa + v_tra + v_fia - v_total;
  v_liq := v_din - v_troco;
  if v_liq < 0 then raise exception 'Troco invalido'; end if;

  update public.vendas set total = v_total where id = v_venda;

  if v_liq > 0 then
    insert into public.pagamentos_venda (loja_id, venda_id, metodo, valor) values (p_loja, v_venda, 'dinheiro', v_liq);
    insert into public.caixa_movimentos (loja_id, tipo, metodo, valor, descricao, venda_id) values (p_loja, 'entrada', 'dinheiro', v_liq, 'Venda', v_venda);
  end if;
  if v_tpa > 0 then
    insert into public.pagamentos_venda (loja_id, venda_id, metodo, valor) values (p_loja, v_venda, 'tpa', v_tpa);
    insert into public.caixa_movimentos (loja_id, tipo, metodo, valor, descricao, venda_id) values (p_loja, 'entrada', 'tpa', v_tpa, 'Venda', v_venda);
  end if;
  if v_tra > 0 then
    insert into public.pagamentos_venda (loja_id, venda_id, metodo, valor) values (p_loja, v_venda, 'transferencia', v_tra);
    insert into public.caixa_movimentos (loja_id, tipo, metodo, valor, descricao, venda_id) values (p_loja, 'entrada', 'transferencia', v_tra, 'Venda', v_venda);
  end if;
  if v_fia > 0 then
    insert into public.pagamentos_venda (loja_id, venda_id, metodo, valor) values (p_loja, v_venda, 'fiado', v_fia);
  end if;

  return jsonb_build_object('venda_id', v_venda, 'total', v_total, 'troco', v_troco, 'fiado', v_fia);
end;
$$;

create or replace function public.lucro_vendas(p_loja uuid, p_de timestamptz default null, p_ate timestamptz default null)
returns table (venda_id uuid, criado_em timestamptz, total numeric, custo numeric, lucro numeric)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if public.papel_na_loja(p_loja) is distinct from 'dono' then
    raise exception 'Apenas o Dono ve o lucro';
  end if;
  return query
    select v.id, v.criado_em, v.total,
           coalesce(sum(round(i.quantidade * i.custo_unitario, 2)), 0)::numeric,
           (v.total - coalesce(sum(round(i.quantidade * i.custo_unitario, 2)), 0))::numeric
    from public.vendas v left join public.itens_venda i on i.venda_id = v.id
    where v.loja_id = p_loja and (p_de is null or v.criado_em >= p_de) and (p_ate is null or v.criado_em < p_ate)
    group by v.id, v.criado_em, v.total;
end;
$$;

revoke execute on function public.confirmar_venda(uuid, jsonb, jsonb, uuid) from public, anon;
revoke execute on function public.lucro_vendas(uuid, timestamptz, timestamptz) from public, anon;
grant execute on function public.confirmar_venda(uuid, jsonb, jsonb, uuid) to authenticated;
grant execute on function public.lucro_vendas(uuid, timestamptz, timestamptz) to authenticated;
