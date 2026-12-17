# Sessao F - Dashboard e Relatorios (Fase 2)

## Estado geral
- Progresso: 100%. Sessao F fechada em 2026-12-17.
- PR #7 com merge na main (merge commit b8fd2bd): https://github.com/negomapaangola-svg/gestao-ia/pull/7
- Producao: build dpl_97yFDzWpXtjpNtvinPZwKBRohbNY READY no commit b8fd2bd.
- Ressalva aceite: apresentacao.test.ts correu sobre uma copia JavaScript (13/13); a execucao direta com node --experimental-strip-types nao foi feita.

## Checklist
- [x] T1 Documento de progresso
- [x] T2 Migracao 0600 (dashboard_resumo, relatorio_mes, top_produtos_lucro, produtos_sem_custo, alertas_loja), aplicada e guardada
- [x] T3 Leituras isoladas f_ler_*; 0601 liga-as a D e E, aplicada e guardada
- [x] T4 Dashboard (app/page.tsx)
- [x] T5 Relatorios (app/relatorios/page.tsx)
- [x] T6 Permissoes no servidor: exigirContexto no ecra e papel validado dentro de cada funcao SQL
- [x] T7 Testes SQL em transacao revertida: 28/28 (0600) e 11/11 (0601)
- [x] T8 Tipos, build e testes: builds Vercel READY (preview e producao); apresentacao.test.ts 13/13 sobre copia JavaScript. Sem GitHub Actions de tipos/testes neste PR
- [x] T9 Validacao manual no browser pelo Fred em 2026-12-17
- [x] T10 Preview READY
- [x] T11 Contrato atualizado (secao da Sessao F)
- [x] T12 PR #7 aberto e integrado

## Validacao manual (Fred, preview, 2026-12-17)
O Fred reportou que fez o guia de testes manuais no preview e que tudo funcionou: venda de referencia (lucro 5.700 Kz), Ver mais e Relatorios, aviso sem custo, prejuizo a vermelho, Top Produtos por Lucro, saida de Caixa nas Despesas, atualizacao sem botao, utilizador Caixa, utilizador Armazem, outra loja e desktop. Nao foram registados valores nem capturas; o resultado e a palavra do Fred.

## Criterios de aceitacao
- Lucro de hoje = 5.700 Kz: SQL e browser (relato do Fred).
- Prejuizo, loja sem vendas, produto sem custo, produto parado, validade proxima, falta de stock, Top Produtos por Lucro diferente da ordem por vendas, troca de dia em Luanda: SQL.
- Despesas, Total a receber, Pagamentos de Clientes e Caixa fechado ligados a D e E: SQL.
- Caixa e Armazem sem custo nem lucro; uma loja sem dados de outra: SQL e browser (relato do Fred).
- Fluxo movel e desktop: browser (relato do Fred).

## Decisoes
- Migracoes 0600 e 0601 (e nao 0300): a Sessao D ja tinha aplicado 0300_caixa.
- X dias de produto parado = 30; validade proxima = 30 dias (features/relatorios/config.ts e contrato).
- Lucro so com itens com custo_unitario > 0; por isso difere de lucro_vendas (C), que inclui itens sem custo.
- Caixa do Dashboard = dinheiro de hoje (entradas menos saidas em dinheiro). TPA e transferencia ficam fora.
- Despesas = saidas do Caixa (origem 'saida', Sessao D). Um levantamento do dono registado como saida conta como despesa.
- Valores calculados em SQL com numeric(14,2); numeros atualizam a cada 15 s, sem botao Calcular.
- Nao foram alterados ficheiros nem tabelas de A, B, C, D ou E.

## Pendentes para fases futuras
- Mostrar Caixa fechado, Pagamentos de Clientes e Total a receber na interface (ligados no SQL; fora do Dashboard por causa da regra dos 3 numeros).
- Workflow de tipos e testes no GitHub Actions que corra apresentacao.test.ts.

## Registo (mais recente primeiro)
- 2026-12-17 22:10 WAT - Merge do PR #7 confirmado (b8fd2bd); producao READY. Sessao F fechada.
- 2026-12-17 22:05 WAT - apresentacao.test.ts executado: 13/13 (copia JavaScript).
- 2026-12-17 21:58 WAT - Fred reporta teste manual no preview: tudo a funcionar.
- 2026-12-17 21:44 WAT - Contrato com a secao da Sessao F.
- 2026-12-17 21:41 WAT - Ficheiro da migracao 0600 guardado.
- 2026-12-17 21:40 WAT - Main (com D e E) trazida para a branch; PR #7 aberto.
- 2026-12-17 21:36 WAT - Migracao 0601 aplicada; 11/11 testes SQL.
- 2026-12-17 13:50 WAT - Codigo do Dashboard e Relatorios; build READY.
- 2026-12-17 12:47 WAT - Migracao 0600 aplicada; 28/28 testes SQL.
- 2026-12-17 12:40 WAT - Branch criada e documento inicial.

## Merge
- Confirmado: PR #7, merge commit b8fd2bd, 2026-12-17 (decisao do Fred).
