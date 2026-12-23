-- 1106 (Sessao O): ficha e salario proprios so com estado 'ativo'.
-- JA APLICADA em producao a 23/12/2026 (Supabase ilvwgmttdcrbhgepfpfi, nome acesso_proprio_activo_1106).
-- Este ficheiro regista o SQL exacto aplicado. Substitui o rascunho docs/propostas/O-1104_acesso_proprio_activo.sql
-- (o numero 1104 ja pertence a definicoes_armazem_1104).
-- O motivo do bloqueio continua acessivel, completo, por public.dados_acesso_bloqueado().
-- Reversao: repor as politicas da migracao 1000 (ver rascunho).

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
