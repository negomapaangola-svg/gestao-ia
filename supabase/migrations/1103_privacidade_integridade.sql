-- 1103: decisoes do Dono de 22/12 sobre privacidade e integridade (Sessao O).
-- 1) historico_fechos: o Caixa passa a ver o nome de quem fechou ou reabriu, nao o email.
--    O Dono continua a ver o email. Mesmas colunas, mesmos nomes e mesma assinatura:
--    fechado_por_email e reaberto_por_email mantem o nome por compatibilidade com a aplicacao.
-- 2) Remove a versao antiga alterar_estado_funcionario(uuid, uuid, text): sem execute para
--    authenticated e anon, sem dependencias em funcoes; a versao com motivo (4 argumentos) fica.
-- 3) funcionarios_salario.loja_id passa a ter de coincidir com a loja do funcionario
--    (chave estrangeira composta). Verificado: 0 linhas incoerentes antes da migracao.

create or replace function public.historico_fechos(p_loja uuid, p_limite integer default 8, p_deslocamento integer default 0)
 returns table(fecho_id uuid, data date, sistema_dinheiro numeric, contado numeric, diferenca numeric, motivo text, fechado_por_email text, fechado_em timestamp with time zone, ativo boolean, reaberto_em timestamp with time zone, reaberto_por_email text, motivo_reabertura text)
 language plpgsql
 stable security definer
 set search_path to ''
as $function$
declare v_papel text := public.papel_na_loja(p_loja);
begin
  if (select auth.uid()) is null or v_papel is null or v_papel not in ('dono','caixa') then
    raise exception 'Sem permissao para ver o historico de fechos' using errcode = '42501';
  end if;
  return query
    select f.id, f.data, f.sistema_dinheiro, f.contado, f.diferenca, f.motivo,
           case when v_papel = 'dono' then uf.email::text else nf.nome end,
           f.fechado_em, (f.reaberto_em is null), f.reaberto_em,
           case when v_papel = 'dono' then ur.email::text else nr.nome end,
           f.motivo_reabertura
    from public.fecho_caixa f
    left join auth.users uf on uf.id = f.fechado_por
    left join auth.users ur on ur.id = f.reaberto_por
    left join public.funcionarios nf on nf.loja_id = f.loja_id and nf.user_id = f.fechado_por
    left join public.funcionarios nr on nr.loja_id = f.loja_id and nr.user_id = f.reaberto_por
    where f.loja_id = p_loja
    order by f.data desc, f.fechado_em desc
    limit least(greatest(p_limite, 1), 50) offset greatest(p_deslocamento, 0);
end $function$;

drop function public.alterar_estado_funcionario(uuid, uuid, text);

alter table public.funcionarios
  add constraint funcionarios_id_loja_unico unique (id, loja_id);

alter table public.funcionarios_salario
  add constraint funcionarios_salario_funcionario_loja_fkey
  foreign key (funcionario_id, loja_id) references public.funcionarios (id, loja_id);
