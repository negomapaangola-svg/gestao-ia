# Sessão M — Aplicação de leis e princípios de UX

Base de partida: `main` em `afc423f37fc7f60d555162e9c455e04973304454`.

## Leis tratadas

| Lei | Estado | PR | Branch |
|---|---|---|---|
| Limiar de Doherty | Integrada (squash `9632f65`) | #18 | `feat/m-lei-doherty` |
| Dados indisponíveis (auditoria, Fase 1) | Integrada (squash `601a3a8`) | #21 | `feat/m-dados-indisponiveis` |
| Testes e2e alinhados com a Sessão K | Integrada (squash `9c80cef`) | #23 | `fix/m-e2e-sessao-k` |
| Módulo partilhado de leitura de valores (Fase 1, decisão 1A) | Integrada (squash `60ab858`) | #39 | `feat/m-valores-modulo` |
| Mercadorias e Gerir com leitura de valores (Fase 1, decisão 1A) | Integrada (squash `a7d4e4f`) | #44 | `feat/m-valores-mercadorias` |

## Limiar de Doherty

**Resumo.** O sistema deve responder em menos de cerca de 400 ms ou, se demorar mais, mostrar logo que está a trabalhar. A lei já era uma das 7 leis base (total, falta pagar e diferença atualizam na hora, sem botão Calcular).

**Ecrãs avaliados.**
- Vendas, carrinho e pagamento: cálculos ao vivo no cliente. Já cumprido, sem alteração.
- Vendas, confirmar venda: «A confirmar» durante o envio e «Venda confirmada» só após a resposta. Já cumprido, sem alteração.
- Vendas, aba «Em espera»: a lista podia mostrar «Sem vendas em espera» antes de o servidor responder. Aplicada.
- Clientes, Caixa, Dashboard e Relatórios: não auditados nesta lei. Ficam por avaliar.

**Decisão.** Aplicada, limitada à aba «Em espera» de Vendas (`features/vendas/vendas-cliente.tsx`).
- Cada consulta marca o estado como «a carregar»; as vendas já visíveis mantêm-se.
- «Sem vendas em espera» só aparece após resposta bem-sucedida com zero registos.
- Em falha mostra-se o erro; numa consulta seguinte bem-sucedida só esse erro é limpo.

**Riscos.** Sem alterações a cálculos, permissões, dados, contrato, migrações ou dependências. Sem toques nem pedidos adicionais ao servidor. O Armazém não tem acesso a Vendas.

**SHAs.** Base `afc423f`; commits `e635904` e `72b62a6`; integração por squash em `9632f65`.

**Testes.**
- GitHub Actions no PR #18 (cabeça `72b62a6`): `verificar`, `qualidade`, `sql` e `e2e` com sucesso.
- Preview Vercel do commit `72b62a6` criado manualmente.
- Teste manual feito pelo Dono no preview: resultado positivo. Não foram anexadas capturas.
- No preview apareceram «kHz» em vez de «Kz» e outra legenda no botão de início. Verificou-se que nenhum commit toca nesses ficheiros; o Dono confirmou que se tratava de tradução automática do browser. Não é defeito desta alteração.

**Produção.** Em 2026-12-21 o Dono indicou que verificou a produção e que está tudo certo. Sem capturas anexadas.

**Reversão.** Reverter o merge do PR #18 (ou os commits `e635904` e `72b62a6`). Sem dados nem migrações.

## Dados indisponíveis em Clientes (auditoria, Fase 1)

**Problema.** Se uma consulta de Clientes falhava, os ecrãs mostravam 0 Kz, lista vazia ou «Sem divida», o que parece um saldo confirmado. Princípios: Doherty e Tesler.

**Decisão.** Quando a consulta falha, o ecrã mostra uma mensagem e o botão «Tentar novamente» (atualiza a página). Sem valores inventados.
- Lista de Clientes: total a receber, aba Fiado e aba Todos (a coluna de dívida mostra — se o fiado falhou).
- Detalhe do cliente: saldo («Saldo indisponível», sem barra de progresso nem formulário de pagamento) e histórico.

**Ficheiros.** `app/clientes/page.tsx`, `app/clientes/[id]/page.tsx`, `features/fiados/clientes-cliente.tsx`, `features/fiados/detalhe-cliente.tsx`.

**Riscos.** Sem alterações a consultas, cálculos, permissões, migrações ou `docs/CONTRATO.md`. Sem pedidos novos ao servidor além do refresh a pedido do utilizador.

**Fora do âmbito.** Se a consulta do próprio cliente falhar, o detalhe continua a mostrar «não encontrado». Fica para decisão posterior.

**SHAs.** Base `8018211`; commits `8c55f53` e `d12b985`; integração por squash em `601a3a8`.

**Testes.**
- GitHub Actions no PR #21 (cabeça `f4c1485`, após atualização com a `main`): `verificar`, `qualidade`, `sql` e `e2e` com sucesso.
- Teste manual com falha simulada: não registado. Em 2026-12-21 o Dono indicou que verificou a produção e que está tudo certo, sem detalhe do cenário de falha.

**Reversão.** Reverter o merge do PR #21. Sem dados nem migrações.

## Testes e2e alinhados com a Sessão K

**Problema.** O e2e falhava na `main` desde a integração da Sessão K com a Sessão L, visível nos PR #20 e #21.

**Causa.** `04-contrato-visual.spec.mjs` só aceitava 5 cores e a aplicação usa `#CA8A04` em `fundoLucro` (`features/relatorios/apresentacao.ts`). `03-dashboard-armazem.spec.mjs` procurava `summary` com «Ver mais», mas o Dashboard usa o componente `VerMais` (botão).

**Decisão.** Só testes: `#CA8A04` acrescentado às cores permitidas e seletor trocado por `getByRole('button', { name: 'Ver mais' })`. Sem alterações à aplicação, a `docs/CONTRATO.md` ou migrações.

**Nota.** O contrato (Sessão K, opção B) diz que não há amarelo fora da paleta. Manter o `#CA8A04` em `fundoLucro` contraria essa regra; o teste de cores deixa de o apanhar. Fica para decisão do Dono.

**SHAs.** Base `8018211`; commits `134b71d` e `6bdf00e`; integração por squash em `9c80cef`. Checks do PR #23 todos com sucesso.

**Reversão.** Reverter o merge do PR #23. Sem dados nem migrações.

## Módulo partilhado de leitura de valores (Fase 1)

**Resumo.** Decisão 1A do Dono (2026-12-22). Acrescenta `lib/valores.ts` com `lerCentimos` e `lerMilesimas`, e `lib/valores.test.ts` com 9 testes, ligado ao `npm test`. Os dois devolvem inteiros (cêntimos e milésimas).

**Regras.**
- Ponto só como milhares (grupos de 3); vírgula para os cêntimos.
- Ponto decimal em Kz é recusado com mensagem clara.
- `pcs` só aceita inteiros.
- `kg` e `ltrs` aceitam ponto ou vírgula, até 3 casas.

**Âmbito.** Sem uso nos ecrãs: o PR não altera comportamento, cálculos, permissões, dados, contrato nem migrações.

**SHAs.** Cabeça do PR `8bfd5ab`; integração por squash em `60ab858`. O registo deste PR em `docs/progresso/` foi integrado no PR #41 (squash `3c4054d`).

**Testes.** GitHub Actions no PR #39: `verificar`, `qualidade`, `sql`, `e2e` e Vercel Preview Comments com sucesso. Os logs detalhados do `e2e` não foram lidos.

**Reversão.** Reverter o merge do PR #39. Sem dados nem migrações.

## Mercadorias e Gerir com leitura de valores (Fase 1)

**Resumo.** Primeiro módulo a usar `lib/valores.ts` nos ecrãs (decisão 1A do Dono, 2026-12-22). Quantidade, custo e preço passam a ser lidos pelo módulo partilhado, com os formatos «5.000», «5 000» e «5000,50».

**Ficheiros.**
- `features/mercadorias/valores.ts` (novo): `lerQuantidadeMercadoria` e `lerPrecoMercadoria`. A quantidade tem de ser maior que zero e caber em `numeric(14,3)` (máximo de 14 algarismos contando as milésimas); `lerMilesimas` sozinho aceitava até 12 algarismos inteiros.
- `features/mercadorias/entrada-form.tsx`: erro junto a cada campo; «Continuar» só ativa com os três valores válidos; preço pré-preenchido com vírgula decimal (antes vinha com ponto e seria recusado).
- `app/mercadorias/gerir/page.tsx`: o preço de edição e a quantidade de transferência são validados no servidor. A unidade da transferência é lida da base de dados e não do formulário. O preço pré-preenchido usa vírgula. A regex antiga `NUM` foi removida.

**Riscos.** Sem alterações a base de dados, migrações, permissões, `docs/CONTRATO.md` ou dependências. As mensagens de erro e permissões de Gerir mantêm-se. Quem escrevia o preço ou a quantidade com ponto decimal (por exemplo `1500.50` em Kz) passa a receber erro; em `kg` e `ltrs` o ponto decimal continua aceite.

**SHAs.** Integração por squash em `a7d4e4f`.

**Testes.**
- GitHub Actions no PR #44: `verificar`, `qualidade`, `sql`, `e2e` e Vercel Preview Comments com sucesso (e2e concluído às 16:28 WAT). Os logs detalhados não foram lidos.
- Não foram escritos testes novos para Entrada nem Gerir.
- Validação no browser (móvel): não feita. Casos por validar: «5.000», «5 000», «5000,50», ponto decimal em Kz, `pcs` com decimais, `kg` com 4 casas e quantidade acima do limite.

**Reversão.** Reverter o merge do PR #44. Sem dados nem migrações.

**Próximos PRs, um por módulo.** Salário, Caixa, Fiados, Vendas.

## Auditoria dos 30 princípios (em curso)

Só leitura; nenhuma alteração aplicada. Vendas auditado pelo código (`features/vendas/vendas-cliente.tsx`), sem validação no browser. Fiados, Caixa, Dashboard, Relatórios, Mercadorias e Definições por auditar.

**Achados em Vendas.**
- Várias ações mostram `error.message` do servidor ao utilizador; deve passar a texto simples em português.
- Fiado a vermelho no ecrã «Venda confirmada»: decisão do Dono (alerta legítimo ou não).
- Postel: o campo de valores de Vendas ainda não usa o módulo partilhado; fica para o PR de Vendas. Em Mercadorias e Gerir foi tratado no PR #44.
- Princípios de animação: sem animações encontradas no código lido; por auditar.
