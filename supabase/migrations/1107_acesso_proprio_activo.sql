-- 1107 (Sessao O): ficha e salario proprios so com estado 'ativo'.
-- SQL ja aplicado em producao em 23/12/2026, sob o nome acesso_proprio_activo_1106.
-- Renumerado apenas no repositorio: 1106 pertence a editar_funcionario_papel_membros.
-- Nao reaplicar em producao para efeito desta renumeracao.
-- O motivo continua acessivel por public.dados_acesso_bloqueado().

drop policy funcionarios_select on public.funcionarios;
create policy funcionarios_select on public.funcionarios for select to authenticated
  using (
    (user_id = (select auth.uid()) and estado = 'ativo')
    or (select public.papel_na_loja(funcionarios.loja_id)) = 'dono'
  );

drop policy funcionarios_salario_select on public.funcionarios_salario;
create policy funcionarios_salario_select on public.funcionarios_salario for select to authenticated
  using (
    (select public.papel_na_loja(funcionarios_salario.loja_id)) = 'dono'
    or exists (
      select 1 from public.funcionarios f
      where f.id = funcionarios_salario.funcionario_id
        and f.user_id = (select auth.uid())
        and f.estado = 'ativo'
    )
  );
