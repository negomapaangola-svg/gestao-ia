-- 1104_definicoes_armazem. NAO aplicada em producao (aguarda aprovacao e backup).
-- Dono e Armazem passam a poder renomear armazens e guardar os dias de produto parado e validade proxima.
-- Caixa continua sem permissao. Corpo igual ao da 0700, so muda a verificacao do papel.

create or replace function public.guardar_definicoes_loja(p_loja uuid, p_dias_parado int, p_dias_validade int)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if (select auth.uid()) is null or coalesce(public.papel_na_loja(p_loja), '') not in ('dono', 'armazem') then
    raise exception 'Apenas o Dono e o Armazem alteram as Definicoes' using errcode = '42501';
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
  if (select auth.uid()) is null or coalesce(public.papel_na_loja(p_loja), '') not in ('dono', 'armazem') then
    raise exception 'Apenas o Dono e o Armazem alteram os Armazens' using errcode = '42501';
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

-- create or replace preserva os grants da 0700 (authenticated; sem public nem anon).
-- Reversao: recriar as duas funcoes a partir da 0700 (verificacao so 'dono').
