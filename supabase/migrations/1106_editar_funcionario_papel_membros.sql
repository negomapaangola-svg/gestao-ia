-- 1106: editar_funcionario passa a atualizar tambem membros.papel (fonte de papel_na_loja).
-- Mesma assinatura e mesmas verificacoes; so acrescenta a sincronizacao quando ha conta.
create or replace function public.editar_funcionario(p_loja uuid, p_id uuid, p_nome text, p_telefone text, p_funcao text, p_papel text, p_inicio date, p_salario numeric, p_turno text)
returns void language plpgsql security definer set search_path = '' as $$
declare v public.funcionarios;
begin
  if (select auth.uid()) is null or coalesce(public.papel_na_loja(p_loja),'') <> 'dono' then
    raise exception 'Sem permissao' using errcode = '42501';
  end if;
  select * into v from public.funcionarios where id = p_id and loja_id = p_loja for update;
  if not found then raise exception 'Funcionario nao encontrado' using errcode = '22023'; end if;
  if v.papel = 'dono' then
    if p_papel is not null and p_papel <> 'dono' then raise exception 'O papel do Dono nao pode mudar' using errcode = '22023'; end if;
  elsif p_papel is not null and p_papel not in ('caixa','armazem') then
    raise exception 'Papel invalido' using errcode = '22023';
  end if;
  update public.funcionarios set nome = coalesce(btrim(p_nome), nome), telefone = nullif(btrim(p_telefone),''), funcao = nullif(btrim(p_funcao),''), papel = coalesce(p_papel, papel), data_inicio = coalesce(p_inicio, data_inicio), turno = coalesce(p_turno, turno) where id = p_id;
  if v.user_id is not null and v.papel <> 'dono' and p_papel is not null then
    update public.membros set papel = p_papel where loja_id = p_loja and user_id = v.user_id and papel <> p_papel;
  end if;
  if p_salario is not null then
    update public.funcionarios_salario set salario_base = p_salario, atualizado_em = now() where funcionario_id = p_id;
  end if;
end $$;
