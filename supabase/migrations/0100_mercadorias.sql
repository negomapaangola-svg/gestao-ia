-- 0100_mercadorias (aplicada no Supabase Gestao IA)
create table public.produtos (
  id uuid primary key default gen_random_uuid(),
  loja_id uuid not null references public.lojas(id) on delete cascade,
  nome text not null check (char_length(btrim(nome)) between 1 and 160),
  unidade text not null check (unidade in ('pcs','kg','ltrs')),
  preco_custo numeric(14,2) not null default 0 check (preco_custo >= 0),
  preco_venda numeric(14,2) not null default 0 check (preco_venda >= 0),
  validade date,
  ativo boolean not null default true,
  criado_em timestamptz not null default now()
);
create table public.stock_armazem (
  produto_id uuid not null references public.produtos(id) on delete cascade,
  armazem_id uuid not null references public.armazens(id) on delete cascade,
  loja_id uuid not null references public.lojas(id) on delete cascade,
  quantidade numeric(14,3) not null default 0 check (quantidade >= 0),
  primary key (produto_id, armazem_id)
);
create table public.entradas_stock (
  id uuid primary key default gen_random_uuid(),
  loja_id uuid not null references public.lojas(id) on delete cascade,
  produto_id uuid not null references public.produtos(id) on delete cascade,
  armazem_id uuid not null references public.armazens(id) on delete cascade,
  quantidade numeric(14,3) not null check (quantidade > 0),
  custo numeric(14,2) not null check (custo >= 0),
  preco_venda numeric(14,2) not null check (preco_venda >= 0),
  validade date,
  criado_em timestamptz not null default now(),
  criado_por uuid default auth.uid() references auth.users(id)
);
create index produtos_loja_nome_idx on public.produtos (loja_id, nome);
create index stock_armazem_armazem_idx on public.stock_armazem (armazem_id);
create index stock_armazem_loja_idx on public.stock_armazem (loja_id);
create index entradas_stock_loja_idx on public.entradas_stock (loja_id);
create index entradas_stock_produto_idx on public.entradas_stock (produto_id);
create index entradas_stock_armazem_idx on public.entradas_stock (armazem_id);
create index entradas_stock_criado_por_idx on public.entradas_stock (criado_por);

create or replace function public.validar_quantidade_unidade() returns trigger
language plpgsql set search_path = public as $$
declare v_un text;
begin
  select unidade into v_un from public.produtos where id = new.produto_id;
  if v_un = 'pcs' and new.quantidade <> trunc(new.quantidade) then
    raise exception 'Unidade pcs so aceita quantidades inteiras' using errcode = '23514';
  end if;
  return new;
end $$;
create trigger entradas_stock_unidade before insert or update on public.entradas_stock
  for each row execute function public.validar_quantidade_unidade();
create trigger stock_armazem_unidade before insert or update on public.stock_armazem
  for each row execute function public.validar_quantidade_unidade();

alter table public.produtos enable row level security;
alter table public.stock_armazem enable row level security;
alter table public.entradas_stock enable row level security;

revoke all on public.produtos, public.stock_armazem, public.entradas_stock from anon, authenticated;
grant select (id, loja_id, nome, unidade, preco_venda, validade, ativo, criado_em) on public.produtos to authenticated;
grant select on public.stock_armazem to authenticated;

create policy produtos_select on public.produtos for select to authenticated using (public.e_membro(loja_id));
create policy stock_select on public.stock_armazem for select to authenticated using (public.e_membro(loja_id));
grant select on public.entradas_stock to authenticated;
create policy entradas_select on public.entradas_stock for select to authenticated using (coalesce(public.papel_na_loja(loja_id),'') in ('dono','armazem'));

create view public.produtos_venda with (security_invoker = true) as
  select p.id, p.loja_id, p.nome, p.unidade, p.preco_venda, p.validade, p.ativo,
         s.armazem_id, coalesce(s.quantidade,0) as quantidade
  from public.produtos p left join public.stock_armazem s on s.produto_id = p.id
  where p.ativo;
grant select on public.produtos_venda to authenticated;

create or replace function public.listar_mercadorias_gestao(p_loja uuid)
returns table (id uuid, nome text, unidade text, preco_custo numeric, preco_venda numeric, validade date, ativo boolean, armazem_id uuid, quantidade numeric)
language plpgsql stable security definer set search_path = public as $$
begin
  if coalesce(public.papel_na_loja(p_loja),'') not in ('dono','armazem') then
    raise exception 'Sem permissao' using errcode = '42501';
  end if;
  return query select p.id, p.nome, p.unidade, p.preco_custo, p.preco_venda, p.validade, p.ativo, s.armazem_id, coalesce(s.quantidade,0)
    from public.produtos p left join public.stock_armazem s on s.produto_id = p.id
    where p.loja_id = p_loja order by p.nome;
end $$;

create or replace function public.registar_entrada_stock(
  p_armazem_id uuid, p_quantidade numeric, p_custo numeric, p_preco_venda numeric,
  p_validade date default null, p_produto_id uuid default null,
  p_nome text default null, p_unidade text default null)
returns uuid language plpgsql security definer set search_path = public as $$
declare v_loja uuid; v_prod uuid := p_produto_id; v_id uuid;
begin
  select loja_id into v_loja from public.armazens where id = p_armazem_id;
  if v_loja is null then raise exception 'Armazem invalido' using errcode='22023'; end if;
  if coalesce(public.papel_na_loja(v_loja),'') not in ('dono','armazem') then
    raise exception 'Sem permissao' using errcode='42501'; end if;
  if p_custo is null then raise exception 'Custo obrigatorio' using errcode='23502'; end if;
  if v_prod is null then
    if p_nome is null or p_unidade is null then
      raise exception 'Nome e unidade obrigatorios para produto novo' using errcode='23502'; end if;
    insert into public.produtos (loja_id, nome, unidade, preco_custo, preco_venda, validade)
      values (v_loja, btrim(p_nome), p_unidade, p_custo, p_preco_venda, p_validade) returning id into v_prod;
  else
    update public.produtos set preco_custo = p_custo, preco_venda = p_preco_venda, validade = p_validade
      where id = v_prod and loja_id = v_loja;
    if not found then raise exception 'Produto invalido' using errcode='22023'; end if;
  end if;
  insert into public.entradas_stock (loja_id, produto_id, armazem_id, quantidade, custo, preco_venda, validade)
    values (v_loja, v_prod, p_armazem_id, p_quantidade, p_custo, p_preco_venda, p_validade) returning id into v_id;
  insert into public.stock_armazem (produto_id, armazem_id, loja_id, quantidade)
    values (v_prod, p_armazem_id, v_loja, p_quantidade)
    on conflict (produto_id, armazem_id) do update set quantidade = public.stock_armazem.quantidade + excluded.quantidade;
  return v_id;
end $$;
revoke execute on function public.registar_entrada_stock from public, anon;
revoke execute on function public.listar_mercadorias_gestao from public, anon;
grant execute on function public.registar_entrada_stock to authenticated;
grant execute on function public.listar_mercadorias_gestao to authenticated;
