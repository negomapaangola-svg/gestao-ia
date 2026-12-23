-- RASCUNHO 1104 (Sessao O). NAO APLICAR em producao sem aprovacao explicita e separada do Dono.
-- Fora de supabase/migrations de proposito; move-se para la quando aprovado.
-- Decisao do Dono (23/12), opcao 2: o funcionario suspenso ou desligado deixa de ler a propria
-- ficha e o proprio salario. O ecra de bloqueio continua a usar dados_acesso_bloqueado().
-- Estado em producao verificado a 23/12 em pg_policies: funcionarios_select e
-- funcionarios_salario_select tal como na migracao 1000.
-- A aplicacao tem de ler o estado de bloqueio so por dados_acesso_bloqueado(), nunca por select
-- em funcionarios, antes de aplicar.

begin;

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

commit;

-- Verificacao (em ambiente de teste, com um funcionario suspenso e um token anterior a suspensao):
--   select count(*) from public.funcionarios;          -- 0 linhas
--   select count(*) from public.funcionarios_salario;   -- 0 linhas
--   select * from public.dados_acesso_bloqueado();      -- 1 linha
-- Com o funcionario activo: ve apenas a propria ficha e o proprio salario. O Dono ve todos.

-- Reversao (repoe as politicas da 1000):
--   drop policy funcionarios_select on public.funcionarios;
--   create policy funcionarios_select on public.funcionarios for select to authenticated using (user_id = (select auth.uid()) or (select public.papel_na_loja(funcionarios.loja_id)) = 'dono');
--   drop policy funcionarios_salario_select on public.funcionarios_salario;
--   create policy funcionarios_salario_select on public.funcionarios_salario for select to authenticated using ((select public.papel_na_loja(funcionarios_salario.loja_id)) = 'dono' or exists (select 1 from public.funcionarios f where f.id = funcionarios_salario.funcionario_id and f.user_id = (select auth.uid())));
