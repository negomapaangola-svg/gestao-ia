-- Sessão H: apagar rascunho próprio e tornar a criação idempotente (migração do localStorage).
create or replace function public.guardar_venda_em_espera(p_loja uuid, p_id uuid, p_revisao integer, p_itens jsonb)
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
    if v_revisao is null then
      select e.revisao into v_revisao from public.vendas_em_espera e
      where e.id = p_id and e.loja_id = p_loja and e.criado_por = v_uid and e.resultado is null;
    end if;
  else
    update public.vendas_em_espera set itens = p_itens, revisao = revisao + 1, atualizado_em = now()
    where id = p_id and loja_id = p_loja and criado_por = v_uid and revisao = p_revisao and resultado is null
    returning revisao into v_revisao;
  end if;
  if v_revisao is null then raise exception 'Venda em espera indisponivel ou alterada; atualize a lista'; end if;
  return v_revisao;
end; $$;

create function public.apagar_venda_em_espera(p_loja uuid, p_id uuid)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null or not coalesce(public.papel_na_loja(p_loja) in ('dono','caixa'), false) then
    raise exception 'Sem permissao para vender nesta loja';
  end if;
  delete from public.vendas_em_espera where id = p_id and loja_id = p_loja and criado_por = auth.uid() and resultado is null;
end; $$;

revoke all on function public.apagar_venda_em_espera(uuid, uuid) from public, anon, authenticated;
grant execute on function public.apagar_venda_em_espera(uuid, uuid) to authenticated;

-- Reversao: drop function public.apagar_venda_em_espera(uuid, uuid); e repor guardar_venda_em_espera conforme 0800.
