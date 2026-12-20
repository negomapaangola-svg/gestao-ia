# Sessão M — Aplicação de leis e princípios de UX

Base de partida: `main` em `afc423f37fc7f60d555162e9c455e04973304454`.

## Leis tratadas

| Lei | Estado | PR | Branch |
|---|---|---|---|
| Limiar de Doherty | Aplicada | #18 | `feat/m-lei-doherty` |
| Dados indisponíveis (auditoria, Fase 1) | Em revisão | por abrir | `feat/m-dados-indisponiveis` |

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

**SHAs.** Base `afc423f`; commits `e635904` e `72b62a6`.

**Testes.**
- GitHub Actions no PR #18 (cabeça `72b62a6`): `verificar`, `qualidade`, `sql` e `e2e` com sucesso.
- Preview Vercel do commit `72b62a6` criado manualmente.
- Teste manual feito pelo Dono no preview: resultado positivo. Não foram anexadas capturas.
- No preview apareceram «kHz» em vez de «Kz» e outra legenda no botão de início. Verificou-se que nenhum commit toca nesses ficheiros; o Dono confirmou que se tratava de tradução automática do browser. Não é defeito desta alteração.

**Redição / reversão.** Reverter o merge do PR #18 (ou os commits `e635904` e `72b62a6`). Sem dados nem migrações.

**Pendente.** Confirmar que o domínio público serve o commit integrado após o merge.

## Dados indisponíveis em Clientes (auditoria, Fase 1)

**Problema.** Se uma consulta de Clientes falhava, os ecrãs mostravam 0 Kz, lista vazia ou «Sem divida», o que parece um saldo confirmado. Princípios: Doherty e Tesler.

**Decisão.** Quando a consulta falha, o ecrã mostra uma mensagem e o botão «Tentar novamente» (atualiza a página). Sem valores inventados.
- Lista de Clientes: total a receber, aba Fiado e aba Todos (a coluna de dívida mostra — se o fiado falhou).
- Detalhe do cliente: saldo («Saldo indisponível», sem barra de progresso nem formulário de pagamento) e histórico.

**Ficheiros.** `app/clientes/page.tsx`, `app/clientes/[id]/page.tsx`, `features/fiados/clientes-cliente.tsx`, `features/fiados/detalhe-cliente.tsx`.

**Riscos.** Sem alterações a consultas, cálculos, permissões, migrações ou `docs/CONTRATO.md`. Sem pedidos novos ao servidor além do refresh a pedido do utilizador.

**Fora do âmbito.** Se a consulta do próprio cliente falhar, o detalhe continua a mostrar «não encontrado». Fica para decisão posterior.

**Base.** `main` em `8018211`; branch `feat/m-dados-indisponiveis`.

**Testes.** Por fazer: Actions e teste manual com falha simulada. Este registo será atualizado depois.

**Reversão.** Reverter o merge do PR. Sem dados nem migrações.
