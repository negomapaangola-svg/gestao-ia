-- Aplicada em producao (projeto Gestao IA) a 2026-12-17. Ver 0401 para a correcao de registar_pagamento_fiado.
create table public.recebimentos_fiado (
  id uuid primary key default gen_random_uuid(),
  loja_id uuid not null references public.lojas(id) on delete cascade,
  cliente_id uuid not null references public.clientes(id),
  valor numeric(14,2) not null check (valor > 0),
  metodo text not null check (metodo in ('dinheiro','tpa','transferencia')),
  caixa_movimento_id uuid not null references public.caixa_movimentos(id),
  data_operacional date not null,
  criado_por uuid not null default auth.uid(),
  criado_em timestamptz not null default now()
);
create index recebimentos_fiado_cliente_idx on public.recebimentos_fiado (loja_id, cliente_id);
alter table public.recebimentos_fiado enable row level security;
create policy recebimentos_select on public.recebimentos_fiado for select to authenticated
  using ((select public.papel_na_loja(loja_id)) in ('dono','caixa'));
revoke all on public.recebimentos_fiado from anon, authenticated, public;
grant select on public.recebimentos_fiado to authenticated;

create or replace function public.saldo_fiado_cliente(p_loja uuid, p_cliente uuid)
returns table(deve numeric, pago numeric, falta numeric)
language sql stable security definer set search_path = ''
as $$
  select d.deve, r.pago, d.deve - r.pago from
   (select coalesce(sum(pv.valor),0) deve from public.pagamentos_venda pv join public.vendas v on v.id = pv.venda_id
     where pv.metodo='fiado' and pv.loja_id=p_loja and v.cliente_id=p_cliente) d,
   (select coalesce(sum(valor),0) pago from public.recebimentos_fiado where loja_id=p_loja and cliente_id=p_cliente) r
  where public.papel_na_loja(p_loja) in ('dono','caixa');
$$;

create or replace function public.fiado_clientes(p_loja uuid)
returns table(cliente_id uuid, nome text, telefone text, deve numeric, pago numeric, falta numeric, desde timestamptz, dias_atraso integer)
language plpgsql stable security definer set search_path = ''
as $$
begin
  if public.papel_na_loja(p_loja) is null or public.papel_na_loja(p_loja) not in ('dono','caixa') then
    raise exception 'Sem permissao para ver clientes desta loja';
  end if;
  return query
  with f as (
    select v.cliente_id, v.criado_em, v.id vid, pv.valor,
           sum(pv.valor) over (partition by v.cliente_id order by v.criado_em, v.id) cum
    from public.pagamentos_venda pv join public.vendas v on v.id = pv.venda_id
    where pv.metodo='fiado' and pv.loja_id=p_loja and v.cliente_id is not null),
  tot as (select f.cliente_id, sum(f.valor) deve from f group by f.cliente_id),
  rec as (select r.cliente_id, sum(r.valor) pago from public.recebimentos_fiado r where r.loja_id=p_loja group by r.cliente_id)
  select c.id, c.nome, c.telefone, t.deve, coalesce(r.pago,0), t.deve - coalesce(r.pago,0),
    (select min(f.criado_em) from f where f.cliente_id=c.id and f.cum > coalesce(r.pago,0)),
    greatest(0, ((now() at time zone 'Africa/Luanda')::date -
      ((select min(f.criado_em) from f where f.cliente_id=c.id and f.cum > coalesce(r.pago,0)) at time zone 'Africa/Luanda')::date))::int
  from tot t join public.clientes c on c.id=t.cliente_id and c.loja_id=p_loja
  left join rec r on r.cliente_id=t.cliente_id
  where t.deve - coalesce(r.pago,0) > 0
  order by 8 desc, 6 desc;
end; $$;

create or replace function public.total_a_receber(p_loja uuid)
returns numeric language plpgsql stable security definer set search_path = ''
as $$
begin
  if public.papel_na_loja(p_loja) is null or public.papel_na_loja(p_loja) not in ('dono','caixa') then
    raise exception 'Sem permissao para ver clientes desta loja';
  end if;
  return coalesce((select sum(falta) from public.fiado_clientes(p_loja)),0);
end; $$;

create or replace function public.historico_cliente(p_loja uuid, p_cliente uuid)
returns table(tipo text, data timestamptz, valor numeric, metodo text, ref_id uuid)
language plpgsql stable security definer set search_path = ''
as $$
begin
  if public.papel_na_loja(p_loja) is null or public.papel_na_loja(p_loja) not in ('dono','caixa') then
    raise exception 'Sem permissao para ver clientes desta loja';
  end if;
  return query
  select 'compra'::text, v.criado_em, pv.valor, 'fiado'::text, v.id
    from public.pagamentos_venda pv join public.vendas v on v.id=pv.venda_id
    where pv.metodo='fiado' and pv.loja_id=p_loja and v.cliente_id=p_cliente
  union all
  select 'pagamento', r.criado_em, r.valor, r.metodo, r.id
    from public.recebimentos_fiado r where r.loja_id=p_loja and r.cliente_id=p_cliente
  order by 2 desc;
end; $$;

create or replace function public.registar_pagamento_fiado(p_loja uuid, p_cliente uuid, p_valor numeric, p_metodo text)
returns jsonb language plpgsql security definer set search_path = ''
as $$
declare
  v_hoje date := (now() at time zone 'Africa/Luanda')::date;
  v_deve numeric; v_pago numeric; v_falta numeric; v_mov uuid; v_rec uuid;
begin
  if (select auth.uid()) is null then raise exception 'Sem sessao iniciada'; end if;
  if public.papel_na_loja(p_loja) is null or public.papel_na_loja(p_loja) not in ('dono','caixa') then
    raise exception 'Sem permissao para registar pagamentos nesta loja';
  end if;
  if p_metodo is null or p_metodo not in ('dinheiro','tpa','transferencia') then raise exception 'Metodo de pagamento invalido'; end if;
  if p_valor is null or p_valor <= 0 or p_valor <> round(p_valor,2) then raise exception 'O valor do pagamento tem de ser positivo'; end if;
  perform 1 from public.lojas l where l.id = p_loja for update;
  if exists (select 1 from public.fecho_caixa f where f.loja_id=p_loja and f.data=v_hoje) then
    raise exception 'O Caixa de hoje ja esta fechado. Nao e possivel registar recebimentos.';
  end if;
  perform 1 from public.clientes c where c.id=p_cliente and c.loja_id=p_loja for update;
  if not found then raise exception 'Cliente nao pertence a esta loja'; end if;
  select s.deve, s.pago, s.falta into v_deve, v_pago, v_falta from public.saldo_fiado_cliente(p_loja, p_cliente) s;
  if v_falta <= 0 then raise exception 'Este cliente nao tem dividas'; end if;
  if p_valor > v_falta then raise exception 'O valor excede o que falta pagar (% Kz)', v_falta; end if;
  insert into public.caixa_movimentos (loja_id, tipo, metodo, valor, descricao, origem, cliente_id, data_operacional)
  values (p_loja, 'entrada', p_metodo, p_valor, 'Pagamento de cliente', 'recebimento_cliente', p_cliente, v_hoje)
  returning id into v_mov;
  insert into public.recebimentos_fiado (loja_id, cliente_id, valor, metodo, caixa_movimento_id, data_operacional)
  values (p_loja, p_cliente, p_valor, p_metodo, v_mov, v_hoje) returning id into v_rec;
  return jsonb_build_object('recebimento_id', v_rec, 'valor', p_valor, 'deve', v_deve, 'pago', v_pago + p_valor, 'falta', v_falta - p_valor);
end; $$;

create or replace function public.editar_cliente(p_loja uuid, p_cliente uuid, p_nome text, p_telefone text)
returns void language plpgsql security definer set search_path = ''
as $$
begin
  if (select auth.uid()) is null then raise exception 'Sem sessao iniciada'; end if;
  if public.papel_na_loja(p_loja) is null or public.papel_na_loja(p_loja) not in ('dono','caixa') then
    raise exception 'Sem permissao para editar clientes desta loja';
  end if;
  if p_nome is null or char_length(trim(p_nome)) = 0 or char_length(trim(p_nome)) > 120 then raise exception 'Nome invalido'; end if;
  update public.clientes set nome = trim(p_nome), telefone = nullif(trim(coalesce(p_telefone,'')),'')
   where id = p_cliente and loja_id = p_loja;
  if not found then raise exception 'Cliente nao encontrado nesta loja'; end if;
end; $$;

create or replace function public.bloquear_apagar_cliente_com_divida()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  if exists (select 1 from public.pagamentos_venda pv join public.vendas v on v.id=pv.venda_id
             where pv.metodo='fiado' and v.cliente_id = old.id) then
    raise exception 'Nao se pode apagar um cliente com historico de fiado';
  end if;
  return old;
end; $$;
create trigger clientes_sem_apagar_divida before delete on public.clientes
  for each row execute function public.bloquear_apagar_cliente_com_divida();

revoke execute on function public.saldo_fiado_cliente(uuid,uuid), public.fiado_clientes(uuid), public.total_a_receber(uuid),
  public.historico_cliente(uuid,uuid), public.registar_pagamento_fiado(uuid,uuid,numeric,text),
  public.editar_cliente(uuid,uuid,text,text), public.bloquear_apagar_cliente_com_divida() from public, anon;
grant execute on function public.saldo_fiado_cliente(uuid,uuid), public.fiado_clientes(uuid), public.total_a_receber(uuid),
  public.historico_cliente(uuid,uuid), public.registar_pagamento_fiado(uuid,uuid,numeric,text),
  public.editar_cliente(uuid,uuid,text,text) to authenticated;
