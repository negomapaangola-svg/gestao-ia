-- 1106_acesso_proprio_activo_e_despesas. JA APLICADA em producao (acesso_proprio_activo_1106 a 2026-12-23). Este ficheiro regista o que ja la esta; nao reaplicar em producao.
-- Serve para o repositorio (e para o Supabase local do e2e) ficar igual a producao.
--
-- 1) f_ler_despesas: usada por dashboard_resumo para descontar as despesas ao lucro do Dono.
--    O corpo de dashboard_resumo com esse desconto ja esta em 1105_dashboard_armazem.sql; a 0600 do repositorio nao o tem.
--    Corpo copiado de producao (lido a 2026-12-30).
-- 2) Politicas funcionarios_select e funcionarios_salario_select: o funcionario le a sua propria ficha so se estiver ativo;
--    o Dono le todas as da loja. Texto copiado de acesso_proprio_activo_1106 em producao.
--
-- Fica de fora (em producao, ainda sem ficheiro): k_0900_relatorio_semanas, k_0901_relatorio_dia, k_0902_lucro_hoje_com_despesas e k_0903_relatorio_serie.

create or replace function public.f_ler_despesas(p_loja uuid, p_de timestamptz, p_ate timestamptz)
returns numeric language sql stable security definer set search_path = '' as $$
  select coalesce(sum(m.valor), 0)::numeric from public.caixa_movimentos m
  where m.loja_id = p_loja and m.origem = 'saida' and m.criado_em >= p_de and m.criado_em < p_ate $$;

drop policy if exists funcionarios_select on public.funcionarios;
create policy funcionarios_select on public.funcionarios for select to authenticated
  using (
    (user_id = (select auth.uid()) and estado = 'ativo')
    or (select public.papel_na_loja(funcionarios.loja_id)) = 'dono'
  );

drop policy if exists funcionarios_salario_select on public.funcionarios_salario;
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
