# Sessao F - Dashboard e Relatorios (Fase 2)

## Estado geral
- Progresso: 85%. Nao concluida: falta a validacao no browser movel e a execucao dos testes da aplicacao.
- PR #7 (rascunho): https://github.com/negomapaangola-svg/gestao-ia/pull/7. Merge: nao confirmado.
- Preview: https://gestao-ia-git-feat-dashboard-relatorios-negomapaangola-svg.vercel.app (build READY no commit 4c0f8e4, antes de trazer a main).

## Checklist
- [x] T1 Documento de progresso
- [x] T2 Migracao 0600: dashboard_resumo, relatorio_mes, top_produtos_lucro, produtos_sem_custo, alertas_loja (aplicada com aprovacao do Fred)
- [x] T3 Leituras isoladas f_ler_* (0600 devolvia zero; 0601 liga a D e E, aplicada com aprovacao)
- [x] T4 Dashboard (app/page.tsx)
- [x] T5 Relatorios (app/relatorios/page.tsx)
- [x] T6 Permissoes no servidor: exigirContexto no ecra e papel validado dentro de cada funcao SQL
- [x] T7 Testes SQL (transacao revertida): 28/28 em 0600 e 11/11 em 0601
- [ ] T8 Testes da app, tipos e build: build Vercel READY em 4c0f8e4; apresentacao.test.ts escrito e NAO executado; GitHub Actions do PR por verificar
- [ ] T9 Validacao no browser em ecra movel (entrar, Dashboard, Ver mais, Relatorios) e confirmacao no browser de Caixa e Armazem: PENDENTE, exige login de teste
- [x] T10 Preview READY
- [x] T11 Contrato atualizado
- [x] T12 PR aberto (rascunho)

## Criterios de aceitacao
- Lucro de hoje = 5.700 Kz: demonstrado em SQL.
- Prejuizo (-200 Kz), loja sem vendas (zeros), produto sem custo fora do lucro, produto parado (60 dias), validade proxima (10 dias), falta de stock: demonstrados em SQL.
- Top Produtos por Lucro difere da ordem por vendas (Arroz 2.500 antes de Agua 1.000, Agua vende 10.000): demonstrado em SQL.
- Troca de dia em Luanda (venda as 00:30 de 18/12 conta a 18, nao a 17): demonstrada em SQL.
- Caixa e Armazem sem custo nem lucro e uma loja sem dados de outra: demonstrado em SQL. No browser: PENDENTE.
- Fluxo movel no browser: PENDENTE.

## Funcoes (migracoes 0600 e 0601)
Todas SECURITY DEFINER, search_path vazio, papel validado, execute revogado a anon.
- dashboard_resumo(p_loja, p_agora): dono e caixa; lucro so para o dono.
- relatorio_mes(p_loja, p_agora): so dono.
- top_produtos_lucro(p_loja, p_agora, p_limite): so dono.
- produtos_sem_custo(p_loja): so dono.
- alertas_loja(p_loja, p_agora, p_dias_parado, p_dias_validade): dono, caixa e armazem; produto parado so para o dono.
- f_ler_despesas, f_ler_caixa_fechado, f_ler_pagamentos_clientes, f_ler_total_a_receber: internas, sem execute para authenticated.

## Decisoes
- Migracoes 0600 e 0601 (e nao 0300): a Sessao D ja tinha aplicado 0300_caixa.
- X dias de produto parado = 30 (features/relatorios/config.ts e contrato). Validade proxima = 30 dias.
- Lucro so com itens com custo_unitario > 0; itens sem custo ficam fora e aparecem no aviso. Por isso difere de lucro_vendas (C), que os inclui.
- Caixa do Dashboard = dinheiro de hoje (entradas menos saidas em dinheiro, por criado_em em Luanda). TPA e transferencia sao banco e ficam fora.
- Despesas = saidas do Caixa (origem 'saida', Sessao D). Nao existe tabela de despesas separada.
- Valores calculados em SQL com numeric(14,2); o JavaScript so formata.
- Numeros atualizam a cada 15 s e quando o ecra volta a ficar visivel, sem botao Calcular.
- Nao foram alterados ficheiros nem tabelas de A, B, C, D ou E; a navegacao inferior nao mudou (Relatorios abre por Ver mais).

## Ligacao a D e E (feita em 0601)
- Despesas: saidas do Caixa (D). Ligado.
- Caixa fechado: fecho_caixa com reaberto_em nulo (D). Ligado na funcao; ainda nao mostrado na interface.
- Pagamentos de Clientes: caixa_movimentos origem 'recebimento_cliente' (D/E). Ligado na funcao; ainda nao mostrado na interface.
- Total a receber: total_a_receber (E). Ligado na funcao; ainda nao mostrado na interface.

## Migracoes
- 0600_dashboard_relatorios e 0601_ligar_caixa_fiados, aplicadas no Supabase Gestao IA com aprovacao do Fred em 2026-12-17.

## Registo (mais recente primeiro)
- 2026-12-17 21:40 WAT - Main (com D e E) trazida para a branch; PR #7 aberto como rascunho.
- 2026-12-17 21:36 WAT - Migracao 0601 aplicada; 11/11 testes SQL de ligacao a D e E.
- 2026-12-17 13:50 WAT - Codigo do Dashboard e Relatorios (commit 4c0f8e4); build READY.
- 2026-12-17 12:47 WAT - Migracao 0600 aplicada; 28/28 testes SQL.
- 2026-12-17 12:40 WAT - Branch criada e documento inicial.

## Por fazer para concluir
- Corrigir ou confirmar o resultado do GitHub Actions e do build apos trazer a main.
- Validar no browser movel com login de teste Dono e Caixa (e Armazem).
- Executar apresentacao.test.ts.
- Merge: decisao do Fred; registar aqui quando confirmado.
