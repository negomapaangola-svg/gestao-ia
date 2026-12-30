-- 1109_custos_para_dono (antes 1105). Sessao H. NAO aplicada em producao (aguarda aprovacao do Dono).
-- So leitura: sem tabelas novas, sem escrita. Serve o aviso de preco abaixo do custo e a margem
-- do item no carrinho de Vendas. So o Dono recebe custos; Caixa e Armazem recebem erro de permissao.

create or replace function public.custos_produtos(p_loja uuid)
returns table (produto_id uuid, preco_custo numeric)
language plpgsql stable security definer set search_path = '' as $$
begin
  if (select auth.uid()) is null or public.papel_na_loja(p_loja) is distinct from 'dono' then
    raise exception 'Sem permissao' using errcode = '42501';
  end if;
  return query
    select p.id, p.preco_custo
    from public.produtos p
    where p.loja_id = p_loja and p.ativo;
end $$;

revoke execute on function public.custos_produtos(uuid) from public, anon;
grant execute on function public.custos_produtos(uuid) to authenticated;

-- Reversao: drop function public.custos_produtos(uuid);
