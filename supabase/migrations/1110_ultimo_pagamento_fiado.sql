-- 1110_ultimo_pagamento_fiado (antes 1106). Sessao H. NAO aplicada em producao (aguarda aprovacao do Dono).
-- So leitura: sem tabelas novas, sem escrita. Serve a linha 'Ultimo pagamento' na aba Fiados.

create or replace function public.ultimo_pagamento_fiado(p_loja uuid)
returns table (cliente_id uuid, ultimo timestamptz, valor numeric)
language plpgsql stable security definer set search_path = '' as $$
begin
  if (select auth.uid()) is null or coalesce(public.papel_na_loja(p_loja), '') not in ('dono', 'caixa') then
    raise exception 'Sem permissao' using errcode = '42501';
  end if;
  return query
    select distinct on (r.cliente_id) r.cliente_id, r.criado_em, r.valor
    from public.recebimentos_fiado r
    where r.loja_id = p_loja
    order by r.cliente_id, r.criado_em desc;
end $$;

revoke execute on function public.ultimo_pagamento_fiado(uuid) from public, anon;
grant execute on function public.ultimo_pagamento_fiado(uuid) to authenticated;

-- Reversao: drop function public.ultimo_pagamento_fiado(uuid);
