# Sessão L — Registar venda em quatro passos

## Integração
O PR #19 integrou a Sessão L na main em 20/12/2026, no commit `9ea17c675cf484497de24973b79e5642f7b6a680`. Substituiu o PR #17, fechado sem merge, e preservou os estados de carregamento da lista Em espera do PR #18. Sem migrações nem alterações à base de dados.

## Evidência automatizada
No PR #19, os jobs verificar, qualidade, sql e e2e passaram antes do merge, no SHA de origem `e61e5ed`. Esta evidência não confirma uma execução separada dos checks no SHA do squash `9ea17c6`.
O E2E, em Supabase local isolado e com dados fictícios, cobre pagamento dividido com troco, fiado parcial e retoma de venda em espera noutro contexto de navegador sem duplicação. Não há evidência nesta verificação de um teste funcional isolado de stock insuficiente nem de fiado total com criação de cliente. Não foi executada nova sessão de testes por falta de acesso confirmado a um ambiente isolado autenticado.

## Avaliação manual do Dono
Em 20/12/2026, o Dono reportou que os testes no preview deram certo, dispensou as capturas e autorizou a revisão e o merge. O preview anterior correspondia a `16f4d30`. Não está discriminado o resultado por cenário, papel, dimensão de ecrã ou lei de UX. A avaliação não constitui verificação manual em produção.

## Produção — verificação em 20/12/2026
O deploy inicial de `9ea17c6` ficou READY. O alias `gestao-ia-seven.vercel.app` resolve agora para o deploy de produção `dpl_7egQNHaGQimJkwekUVGTbtSQWsgJ`, READY, da main no commit `9c80cefa71fb5d366b57d90bfdd0dd60207dcdb4`. O código desse SHA contém as quatro telas em `features/vendas/fluxo/`. A tentativa de abrir `/vendas` não devolveu conteúdo inspecionável; a rota requer sessão da aplicação. Falta inspeção visual autenticada. Não foram confirmadas vendas nem criados clientes ou vendas em espera em produção.
