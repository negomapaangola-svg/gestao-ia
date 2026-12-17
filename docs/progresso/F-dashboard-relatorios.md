# Sessao F - Dashboard e Relatorios (Fase 2)

## Estado geral
- Progresso: 98%. Todos os criterios de aceitacao estao demonstrados. Falta so o merge, que e decisao do Fred e fica registado em separado.
- PR #7: https://github.com/negomapaangola-svg/gestao-ia/pull/7. Merge: nao confirmado.
- Preview: https://gestao-ia-git-feat-dashboard-relatorios-negomapaangola-svg.vercel.app

## Checklist
- [x] T1 Documento de progresso
- [x] T2 Migracao 0600 (dashboard_resumo, relatorio_mes, top_produtos_lucro, produtos_sem_custo, alertas_loja), aplicada e guardada
- [x] T3 Leituras isoladas f_ler_*; 0601 liga-as a D e E, aplicada e guardada
- [x] T4 Dashboard (app/page.tsx)
- [x] T5 Relatorios (app/relatorios/page.tsx)
- [x] T6 Permissoes no servidor: exigirContexto no ecra e papel validado dentro de cada funcao SQL
- [x] T7 Testes SQL em transacao revertida: 28/28 (0600) e 11/11 (0601)
- [x] T8 Tipos, build e testes: builds Vercel READY nos commits 18255f6, 9d4511f e 3aa9586 (inclui verificacao de tipos). apresentacao.test.ts executado em Node 20: 13/13 aprovadas, sobre uma copia JavaScript do ficheiro (anotacoes de tipo retiradas a mao; o Node 20 do ambiente nao corre TypeScript). Execucao direta com node --experimental-strip-types nao feita. Sem GitHub Actions de tipos/testes neste PR: so o check Vercel Preview Comments (sucesso)
- [x] T9 Validacao manual no browser pelo Fred em 2026-12-17 (ver abaixo)
- [x] T10 Preview READY
- [x] T11 Contrato atualizado (commit 2ff1caf)
- [x] T12 PR #7 aberto

## Validacao manual (Fred, preview, 2026-12-17)
O Fred reportou que fez o guia de testes manuais no preview e que tudo funcionou. O guia cobriu: venda de referencia (lucro 5.700 Kz), Ver mais e Relatorios, aviso sem custo, prejuizo a vermelho, Top Produtos por Lucro, saida de Caixa nas Despesas, atualizacao sem botao, utilizador Caixa (sem lucro, sem Relatorios), utilizador Armazem (so alertas), outra loja e desktop. Nao foram registados valores nem capturas; o resultado e a palavra do Fred.

## Criterios de aceitacao
- Lucro de hoje = 5.700 Kz: SQL e browser (relato do Fred).
- Prejuizo (-200 Kz), loja sem vendas, produto sem custo fora do lucro, produto parado (60 dias), validade proxima, falta de stock, Top Produtos por Lucro diferente da ordem por vendas, troca de dia em Luanda: SQL.
- Despesas, Total a receber, Pagamentos de Clientes e Caixa fechado ligados a D e E: SQL (Despesas 300, lucro do mes 2.200, total a receber 300).
- Caixa e Armazem sem custo nem lucro; uma loja sem dados de outra: SQL e browser (relato do Fred).
- Fluxo movel e desktop: browser (relato do Fred).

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
- 2026-12-17 22:05 WAT - apresentacao.test.ts executado: 13/13 aprovadas (copia JavaScript). Progresso 98%.
- 2026-12-17 21:58 WAT - Fred reporta teste manual no preview: tudo a funcionar. T9 concluido.
- 2026-12-17 21:50 WAT - Verificacao: builds READY; sem GitHub Actions de tipos/testes no PR.
- 2026-12-17 21:44 WAT - Contrato com a secao da Sessao F (2ff1caf).
- 2026-12-17 21:41 WAT - Ficheiro da migracao 0600 guardado (3aa9586).
- 2026-12-17 21:40 WAT - Main (com D e E) trazida para a branch; PR #7 aberto.
- 2026-12-17 21:36 WAT - Migracao 0601 aplicada; 11/11 testes SQL.
- 2026-12-17 13:50 WAT - Codigo do Dashboard e Relatorios (4c0f8e4); build READY.
- 2026-12-17 12:47 WAT - Migracao 0600 aplicada; 28/28 testes SQL.
- 2026-12-17 12:40 WAT - Branch criada e documento inicial.

## Merge
- Nao confirmado. Registar aqui, em separado, quando o merge for confirmado.
