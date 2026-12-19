# Sessão J — Marco de aplicação da identidade (19/12/2026)

Branch `feat/j-integrar-identidade`, PR #15 (rascunho), base `main` em `36f14bfe3e0dd7da67b5df0fab4f5fe16bac4468`.

## Commits
- `2236e92`: tokens, fontes Sora/Inter, logo no login e cabeçalho, favicon, manifesto, mapeamento das classes Tailwind (bege, carvao, verde, vermelho, cinza) para a nova paleta.
- `edf0ebc`: Card com superfície branca, raio 16 px e sombra discreta; números grandes em Sora.
- Este commit: barra inferior com indicador do separador ativo (linha e peso, não só cor), aria-current, safe area; números do Dashboard em Sora.

## Como a identidade chega aos 7 módulos
As classes existentes (`bg-bege`, `text-carvao`, `text-verde`, `text-vermelho`, `border-cinza`) foram remapeadas em `tailwind.config.ts`, por isso todos os ecrãs (Dashboard, Vendas, Mercadorias, Clientes, Caixa, Relatórios, Definições) passam a usar a nova paleta sem alterar lógica, permissões, cálculos ou dados.

## Pendente (não validado)
- Verificação de tipos, lint, build e checks do Actions neste SHA.
- Validação manual a 390 px e 1440 px, três papéis, teclado/foco, via preview.
- Política de cor do lucro: `classeLucro` ainda devolve verde/vermelho para valores em Kz; a identidade pede dinheiro sempre na cor do texto. Decisão do Dono necessária.
- Contrato (`docs/CONTRATO.md`) ainda lista a paleta antiga: aprovação explícita pendente.
- Vercel: preview do SHA mais recente por confirmar (possível limite diário).
- Sem migrações, sem alterações ao Supabase, sem merge.

## Reversão
Reverter o PR #15 (com autorização) e confirmar o deployment anterior; a base de dados não é tocada.
