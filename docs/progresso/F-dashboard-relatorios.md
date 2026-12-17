# Sessao F - Dashboard e Relatorios (Fase 2)

## Estado geral
- Progresso: 90%. NAO concluida: faltam a validacao no browser (feita pelo Fred) e a execucao do teste da app.
- PR #7 (rascunho): https://github.com/negomapaangola-svg/gestao-ia/pull/7. Merge: nao confirmado.
- Preview: https://gestao-ia-git-feat-dashboard-relatorios-negomapaangola-svg.vercel.app

## Checklist
- [x] T1 Documento de progresso
- [x] T2 Migracao 0600 (dashboard_resumo, relatorio_mes, top_produtos_lucro, produtos_sem_custo, alertas_loja), aplicada e guardada
- [x] T3 Leituras isoladas f_ler_*; 0601 liga-as a D e E, aplicada e guardada
- [x] T4 Dashboard (app/page.tsx)
- [x] T5 Relatorios (app/relatorios/page.tsx)
- [x] T6 Permissoes no servidor: exigirContexto no ecra e papel validado dentro de cada funcao SQL
- [x] T7 Testes SQL em transacao revertida: 28/28 (0600) e 11/11 (0601)
- [~] T8 Tipos e build: builds Vercel READY nos commits 18255f6 (main trazida), 9d4511f e 3aa9586; build de 2ff1caf a correr na ultima verificacao. Teste apresentacao.test.ts escrito e NAO executado (nao ha shell nem workflow que o corra neste PR). Nao ha GitHub Actions de tipos/testes a correr no PR: so o check Vercel Preview Comments (sucesso)
- [ ] T9 Validacao no browser em ecra movel (entrar, Dashboard, Ver mais, Relatorios) e confirmacao no browser de Caixa e Armazem: PENDENTE, a fazer pelo Fred no preview
- [x] T10 Preview READY
- [x] T11 Contrato atualizado (commit 2ff1caf)
- [x] T12 PR #7 aberto (rascunho)

## Criterios de aceitacao
- Lucro de hoje = 5.700 Kz: demonstrado em SQL.
- Prejuizo (-200 Kz), loja sem vendas (zeros), produto sem custo fora do lucro, produto parado (60 dias), validade proxima (10 dias), falta de stock: demonstrados em SQL.
- Top Produtos por Lucro difere da ordem por vendas (Arroz 2.500 antes de Agua 1.000; Agua vende 10.000): demonstrado em SQL.
- Troca de dia em Luanda (venda as 00:30 de 18/12 conta a 18, nao a 17): demonstrada em SQL.
- Despesas, Total a receber, Pagamentos de Clientes e Caixa fechado ligados a D e E: demonstrado em SQL (Despesas 300, lucro do mes 2.200, total a receber 300).
- Caixa e Armazem sem custo nem lucro e uma loja sem dados de outra: demonstrado em SQL. No browser: PENDENTE.
- Fluxo movel no browser: PENDENTE.

## Funcoes (migracoes 0600 e 0601)
Todas SECURITY DEFINER, search_path vazio, papel validado, execute revogado a anon. Detalhe em docs/CONTRATO.md.

## Decisoes
- Migracoes 0600 e 0601 (e nao 0300): a Sessao D ja tinha aplicado 0300_caixa.
- X dias de produto parado = 30; validade proxima = 30 dias (features/relatorios/config.ts e contrato).
- Lucro so com itens com custo_unitario > 0; itens sem custo ficam fora e aparecem no aviso. Por isso difere de lucro_vendas (C), que os inclui.
- Caixa do Dashboard = dinheiro de hoje (entradas menos saidas em dinheiro). TPA e transferencia ficam fora.
- Despesas = saidas do Caixa (origem 'saida', Sessao D). Um levantamento do dono registado como saida conta como despesa.
- Valores calculados em SQL com numeric(14,2); o JavaScript so formata.
- Numeros atualizam a cada 15 s e quando o ecra volta a ficar visivel, sem botao Calcular.
- Nao foram alterados ficheiros nem tabelas de A, B, C, D ou E; a navegacao inferior nao mudou (Relatorios abre por Ver mais).

## Ligacao a D e E
- Despesas, Caixa fechado, Pagamentos de Clientes e Total a receber: ligados em 0601. Caixa fechado, Pagamentos de Clientes e Total a receber ainda nao aparecem na interface (regra dos 3 numeros).

## Registo (mais recente primeiro)
- 2026-12-17 21:50 WAT - Verificacao: builds READY; sem GitHub Actions de tipos/testes no PR; documento atualizado.
- 2026-12-17 21:44 WAT - Contrato com a secao da Sessao F (2ff1caf).
- 2026-12-17 21:41 WAT - Ficheiro da migracao 0600 guardado (3aa9586).
- 2026-12-17 21:40 WAT - Main (com D e E) trazida para a branch; PR #7 aberto.
- 2026-12-17 21:36 WAT - Migracao 0601 aplicada; 11/11 testes SQL.
- 2026-12-17 13:50 WAT - Codigo do Dashboard e Relatorios (4c0f8e4); build READY.
- 2026-12-17 12:47 WAT - Migracao 0600 aplicada; 28/28 testes SQL.
- 2026-12-17 12:40 WAT - Branch criada e documento inicial.

## Por fazer para concluir
- Fred: validar no preview (Dono, Caixa, Armazem, outra loja) e registar aqui o resultado.
- Executar apresentacao.test.ts.
- Merge: decisao do Fred; registar aqui quando confirmado.
