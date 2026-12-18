-- Sessão H: histórico de fechos de caixa (só leitura). Aplicada em produção em 2026-12-18.
create or replace function public.historico_fechos(p_loja uuid, p_limite int default 8, p_deslocamento int default 0)
returns table (fecho_id uuid, data date, sistema_dinheiro numeric, contado numeric, diferenca numeric, motivo text, fechado_por_email text, fechado_em timestamptz, ativo boolean, reaberto_em timestamptz, reaberto_por_email text, motivo_reabertura text)
language plpgsql stable security definer set search_path = '' as $$
declare v_papel text := public.papel_na_loja(p_loja);
begin
  if (select auth.uid()) is null or v_papel is null or v_papel not in ('dono','caixa') then
    raise exception 'Sem permissao para ver o historico de fechos' using errcode = '42501';
  end if;
  return query
    select f.id, f.data, f.sistema_dinheiro, f.contado, f.diferenca, f.motivo,
           uf.email::text, f.fechado_em, (f.reaberto_em is null), f.reaberto_em, ur.email::text, f.motivo_reabertura
    from public.fecho_caixa f
    left join auth.users uf on uf.id = f.fechado_por
    left join auth.users ur on ur.id = f.reaberto_por
    where f.loja_id = p_loja
    order by f.data desc, f.fechado_em desc
    limit least(greatest(p_limite, 1), 50) offset greatest(p_deslocamento, 0);
end $$;
revoke execute on function public.historico_fechos(uuid, int, int) from public, anon;
grant execute on function public.historico_fechos(uuid, int, int) to authenticated;

-- Reversao: drop function public.historico_fechos(uuid, int, int);
