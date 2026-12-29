# Sessão N — Checks da main

## Estado (2026-12-29, 22:05 WAT)
- Os checks `sql`, `qualidade`, `verificar` e `e2e` do commit `93162c2` (PR #84) falharam a 24/12/2026 em poucos segundos, sem executar passos. A causa foi o bloqueio de faturação do GitHub Actions, não o código.
- O PR #84 foi integrado por squash na `main` (commit `2791e29`) com esses checks a vermelho.
- A 29/12/2026 o repositório passou a público, o que deixa de gastar a quota de minutos do Actions.
- Os jobs foram reexecutados na `main` e passaram: `sql`, `qualidade`, `verificar` e `e2e`. A confirmação é do Dono (símbolo verde no separador Actions); os logs não foram lidos diretamente.
- O `e2e` passou com a migração `1106` já aplicada em produção.
- Por o repositório ser público, convém confirmar que nenhuma chave (`service_role` do Supabase, tokens da Vercel, ficheiros `.env`) consta do histórico do Git; se constar, rodar a chave.
- Pendente 13 de `N-funcionarios.md` mantém-se: reler `editar_funcionario` em produção e reconciliar as migrações `1105` e `1106`.
