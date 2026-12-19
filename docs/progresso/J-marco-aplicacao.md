# Sessão J — Marco de aplicação da identidade (19/12/2026)

Estado: integrado na `main`. PR #15 (`feat/j-integrar-identidade`) fundido com merge commit `afc423f` (HEAD do PR `1b66790`). Base anterior da `main`: `36f14bf`.

## Commits do PR
- `2236e92`: tokens, fontes Sora/Inter, logo no login e cabeçalho, favicon, manifesto, mapeamento Tailwind (bege, carvao, verde, vermelho, cinza) para a nova paleta.
- `edf0ebc`: Card com superfície branca, raio 16 px e sombra discreta; números grandes em Sora.
- `a7468f6`: paleta Tailwind, barra inferior com indicador ativo (linha e peso, aria-current, safe area).
- `20fc2ee`: middleware não redireciona `logo-completo.svg`.
- `b37a9ef`, `b94aca1`: estados de erro, valores financeiros na cor do texto, legenda e ícone de Prejuízo, sidebar desktop de 240 px (mantém `modulosDoPapel(papel)`).
- `3025b74`, `0ce6f31`, `7dde16b`: Skeleton, sprite de ícones, CSS da Fase 3, ErrorState, EmptyState, AlertBanner.
- `d792bbe`, `30e34a9`: layout Fase 3 de login e registo, Toast nas mensagens de erro.
- `bdb6974`: BottomSheet na edição do cliente, Toast, EmptyState e acessibilidade do filtro de armazém.
- `79ffdc7`: fecho de caixa volta a submeter diretamente (o diálogo de confirmação quebrava o teste e2e do fecho).
- `7b23f30`: `docs/CONTRATO.md` e teste e2e 04 passam para a nova paleta (F8FAFC, 0B3F43, 0F766E, B4534B, E2E8E6).
- `2b78b3a`: removido `app/loading.tsx` global (causava o erro "Execution context was destroyed" no teste do Armazém).
- `665e8f8`, `1b66790`: hex antigos (#D64545, #0E9A6B) trocados por `text-vermelho` e `text-verde` em Caixa, Histórico de fechos, Lista de Compras e Gerir Mercadorias.

## Verificação
- Checks do PR no HEAD `1b66790`: e2e, verificar, qualidade e sql com sucesso (19/12/2026, ~19:37 UTC).
- Vercel: deployment de produção `dpl_FUWmpvw3UoGd1sLLQ2HvQSmM2f2b` em estado READY para o commit `afc423f`.
- Sem migrações, sem alterações ao Supabase, autenticação, permissões, cálculos ou dados.

## Decisões
- `AppNavigation` e `WarehouseSelector` da Fase 3 não foram usados: a matriz de permissões e as opções fixas diferem da app; a navegação preserva `modulosDoPapel`.
- Contrato visual revisto com aprovação do Dono em 19/12/2026; paleta anterior fica no histórico do contrato.

## Pendente (não validado)
- Validação manual no site de produção: 390 px e 1440 px, três papéis, teclado e foco. Capturas antes/depois não feitas.
- Domínio público e erros em runtime ainda não verificados.
- Skeleton global removido; pode voltar apenas em rotas específicas.
- Toasts e BottomSheet ainda não ligados aos fluxos completos de Vendas, Caixa e Mercadorias.
- Política de cor do lucro (`classeLucro` verde/vermelho em Kz) por decidir pelo Dono.
- `docs/progresso/J-identidade-visual.md` não foi atualizado nesta altura.

## Reversão
Reverter o PR #15 (com autorização) e confirmar o deployment anterior; a base de dados não é tocada.
