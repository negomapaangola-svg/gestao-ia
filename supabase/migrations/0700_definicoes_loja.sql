-- 0700_definicoes_loja. Sessao G. NAO aplicada em producao (aguarda aprovacao).
-- Fuso Africa/Luanda. Sem multimoeda: a moeda do sistema e Kz.

create table public.definicoes_loja (
  loja_id uuid primary key references public.lojas(id) on delete cascade,
  dias_parado int not null default 30 check (dias_parado between 1 and 365),
  dias_validade int not null default 30 check (dias_validade between 1 and 365),
  atualizado_em timestamptz not null default now(),
  atualizado_por uuid references auth.users(id) on delete set null
);
alter table public.definicoes_loja enable row level security;
revoke all on public.definicoes_loja from anon, authenticated;
grant select on public.definicoes_loja to authenticated;
create policy definicoes_loja_select on public.definicoes_loja for select to authenticated using (public.e_membro(loja_id));

insert into public.definicoes_loja(loja_id) select id from public.lojas on conflict do nothing;

create or replace function public.lojas_definicoes_inicial()
returns trigger language plpgsql security definer set search_path = '' as $$
begin insert into public.definicoes_loja(loja_id) values (new.id) on conflict do nothing; return new; end $$;
create trigger lojas_definicoes_inicial after insert on public.lojas for each row execute function public.lojas_definicoes_inicial();
revoke all on function public.lojas_definicoes_inicial() from public, anon, authenticated;

create or replace function public.guardar_definicoes_loja(p_loja uuid, p_dias_parado int, p_dias_validade int)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if (select auth.uid()) is null or public.papel_na_loja(p_loja) is distinct from 'dono' then
    raise exception 'Apenas o Dono altera as Definicoes' using errcode = '42501';
  end if;
  if p_dias_parado is null or p_dias_parado not between 1 and 365 then
    raise exception 'Dias de produto parado: valor entre 1 e 365' using errcode = '22023';
  end if;
  if p_dias_validade is null or p_dias_validade not between 1 and 365 then
    raise exception 'Dias de validade proxima: valor entre 1 e 365' using errcode = '22023';
  end if;
  insert into public.definicoes_loja(loja_id, dias_parado, dias_validade, atualizado_em, atualizado_por)
  values (p_loja, p_dias_parado, p_dias_validade, now(), (select auth.uid()))
  on conflict (loja_id) do update set dias_parado = excluded.dias_parado, dias_validade = excluded.dias_validade,
    atualizado_em = excluded.atualizado_em, atualizado_por = excluded.atualizado_por;
end $$;

create or replace function public.renomear_armazem(p_loja uuid, p_armazem uuid, p_nome text)
returns void language plpgsql security definer set search_path = '' as $$
declare v_nome text := trim(coalesce(p_nome, ''));
begin
  if (select auth.uid()) is null or public.papel_na_loja(p_loja) is distinct from 'dono' then
    raise exception 'Apenas o Dono altera os Armazens' using errcode = '42501';
  end if;
  if char_length(v_nome) not between 1 and 60 then
    raise exception 'Nome do armazem: 1 a 60 caracteres' using errcode = '22023';
  end if;
  if exists (select 1 from public.armazens a where a.loja_id = p_loja and a.id <> p_armazem and lower(a.nome) = lower(v_nome)) then
    raise exception 'Ja existe um armazem com esse nome' using errcode = '23505';
  end if;
  update public.armazens set nome = v_nome where id = p_armazem and loja_id = p_loja;
  if not found then raise exception 'Armazem nao encontrado nesta loja' using errcode = 'P0002'; end if;
end $$;

-- Identidade do armazem imutavel: so o nome pode mudar.
create or replace function public.armazens_so_nome()
returns trigger language plpgsql set search_path = '' as $$
begin
  if new.id is distinct from old.id or new.loja_id is distinct from old.loja_id then
    raise exception 'A identidade do armazem nao pode mudar' using errcode = '42501';
  end if;
  return new;
end $$;
create trigger armazens_so_nome before update on public.armazens for each row execute function public.armazens_so_nome();

-- Alertas passam a usar os parametros da loja. Parametro explicito (nao nulo) continua a ter prioridade.
create or replace function public.alertas_loja(p_loja uuid, p_agora timestamptz default now(), p_dias_parado int default null, p_dias_validade int default null)
returns table (tipo text, produto_id uuid, nome text, unidade text, valor numeric)
language plpgsql stable security definer set search_path = '' as $$
declare
  v_papel text := public.papel_na_loja(p_loja);
  v_hoje date := (p_agora at time zone 'Africa/Luanda')::date;
  v_parado int; v_validade int;
begin
  if (select auth.uid()) is null or v_papel is null or v_papel not in ('dono','caixa','armazem') then
    raise exception 'Sem permissao' using errcode = '42501';
  end if;
  select coalesce(p_dias_parado, d.dias_parado, 30), coalesce(p_dias_validade, d.dias_validade, 30)
    into v_parado, v_validade
    from (select 1) x left join public.definicoes_loja d on d.loja_id = p_loja;
  return query
  with st as (
    select p.id, p.nome, p.unidade, p.validade, p.criado_em,
           coalesce((select sum(s.quantidade) from public.stock_armazem s where s.produto_id = p.id), 0) as qtd,
           (select max(v.criado_em) from public.itens_venda i join public.vendas v on v.id = i.venda_id where i.produto_id = p.id) as ultima
    from public.produtos p where p.loja_id = p_loja and p.ativo)
  select 'falta'::text, st.id, st.nome, st.unidade, st.qtd from st where st.qtd <= 0
  union all
  select 'validade'::text, st.id, st.nome, st.unidade, (st.validade - v_hoje)::numeric from st
    where st.qtd > 0 and st.validade is not null and st.validade <= v_hoje + v_validade
  union all
  select 'parado'::text, st.id, st.nome, st.unidade,
         (v_hoje - ((coalesce(st.ultima, st.criado_em)) at time zone 'Africa/Luanda')::date)::numeric
    from st where v_papel = 'dono' and st.qtd > 0
      and coalesce(st.ultima, st.criado_em) < p_agora - make_interval(days => v_parado)
  order by 1, 5;
end $$;

do $$ declare f text; begin
  foreach f in array array['guardar_definicoes_loja(uuid, int, int)', 'renomear_armazem(uuid, uuid, text)', 'alertas_loja(uuid, timestamptz, int, int)'] loop
    execute format('revoke execute on function public.%s from public, anon', f);
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
end $$;

-- Reversao: drop trigger armazens_so_nome on public.armazens; drop trigger lojas_definicoes_inicial on public.lojas;
-- drop function guardar_definicoes_loja, renomear_armazem, armazens_so_nome, lojas_definicoes_inicial; drop table public.definicoes_loja;
-- e recriar alertas_loja a partir de 0600 (defaults 30/30).
