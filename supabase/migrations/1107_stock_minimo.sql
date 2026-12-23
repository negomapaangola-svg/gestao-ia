-- 1107_stock_minimo. Sessao H. NAO aplicada em producao (aguarda aprovacao do Dono).
-- Excecao ao contrato da H autorizada pelo Dono: limiar de reposicao configuravel.
-- Depende de 0700_definicoes_loja (Sessao G), que tambem nao esta aplicada em producao.
-- Nao altera guardar_definicoes_loja: usa uma funcao propria para nao quebrar o ecra de Definicoes atual.

alter table public.definicoes_loja
  add column if not exists stock_minimo numeric(14,3) not null default 5 check (stock_minimo >= 0);

create or replace function public.guardar_stock_minimo(p_loja uuid, p_stock_minimo numeric)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if (select auth.uid()) is null or public.papel_na_loja(p_loja) is distinct from 'dono' then
    raise exception 'Apenas o Dono altera as Definicoes' using errcode = '42501';
  end if;
  if p_stock_minimo is null or p_stock_minimo < 0 then
    raise exception 'Stock minimo: valor igual ou superior a 0' using errcode = '22023';
  end if;
  insert into public.definicoes_loja(loja_id, stock_minimo, atualizado_em, atualizado_por)
  values (p_loja, p_stock_minimo, now(), (select auth.uid()))
  on conflict (loja_id) do update set stock_minimo = excluded.stock_minimo,
    atualizado_em = excluded.atualizado_em, atualizado_por = excluded.atualizado_por;
end $$;

revoke execute on function public.guardar_stock_minimo(uuid, numeric) from public, anon;
grant execute on function public.guardar_stock_minimo(uuid, numeric) to authenticated;

-- Reversao: drop function public.guardar_stock_minimo(uuid, numeric); alter table public.definicoes_loja drop column stock_minimo;
