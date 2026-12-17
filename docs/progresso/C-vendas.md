# Progresso - Sessao C (Vendas e clientes minimo)

## Estado geral
100% - Fase 1 concluida. PR #4 mergeado na main (commit 0b6cd86) depois do PR #3 da Sessao B e do PR #2 da Sessao A. Producao READY.

## Checklist
- [x] T1 Documento de progresso (2026-12-17 00:10 WAT)
- [x] T2 Migracoes 0200 e 0201 aplicadas e guardadas; get_advisors corrido (2026-12-17 09:50 WAT)
- [x] T3 Tela 1 Escolher produto (2026-12-17 10:05 WAT)
- [x] T4 Tela 2 Quantidade e unidade (2026-12-17 10:05 WAT)
- [x] T5 Tela 3 Pagamento dividido (2026-12-17 10:05 WAT)
- [x] T6 Tela 4 Confirmar (2026-12-17 10:05 WAT)
- [x] T7 Clientes minimo (2026-12-17 10:05 WAT)
- [x] T8 Tipos TypeScript (2026-12-17 09:55 WAT)
- [x] T9 Testes: SQL e calculo aprovados por mim; teste ponta a ponta no browser aprovado pelo utilizador (2026-12-17 12:03 WAT)
- [x] T10 Deploy: preview dpl_DRet8np7NsR8U5ywsR3xpDqgLVXS READY (2026-12-17 10:00 WAT)
- [x] T11 Pull request #4 aberto e mergeado pelo utilizador (2026-12-17 12:06 WAT)

## Registo (mais recente primeiro)
- 2026-12-17 12:16 - Este documento atualizado. Producao dpl_5TCxUKrv6VwkU77DdMKzAxjprEcV (commit 0b6cd86) READY.
- 2026-12-17 12:06 - Merge do PR #4 na main (0b6cd86), por decisao do utilizador. O PR #3 (B) ja estava mergeado (3981294).
- 2026-12-17 12:03 - Utilizador aprovou o teste das telas.
- 2026-12-17 10:02 - Preview READY depois de trazer a main para a branch.
- 2026-12-17 09:58 - PR #4 aberto; branch atualizada com a main (32b6316).
- 2026-12-17 10:05 - Telas e logica: app/vendas, app/clientes, features/vendas.
- 2026-12-17 09:55 - Migracao 0201 guardada, tipos, contrato com coluna metodo.
- 2026-12-17 09:52 - Testes SQL numa transacao revertida. Sem dados de teste na base.
- 2026-12-17 09:48 - Migracao 0201_confirmar_venda aplicada.
- 2026-12-17 00:20 - Migracao 0200_vendas_tabelas aplicada e guardada.
- 2026-12-17 00:10 - Criado este documento.

## Alteracao ao contrato
- caixa_movimentos ganha a coluna metodo ('dinheiro','tpa','transferencia'), para a Fase 2 separar o Caixa por metodo. Feita em docs/CONTRATO.md.

## Funcoes
- public.confirmar_venda(p_loja uuid, p_itens jsonb, p_pagamentos jsonb, p_cliente uuid default null) returns jsonb {venda_id, total, troco, fiado}. Itens: [{produto_id, armazem_id, quantidade}]. Pagamentos: [{metodo, valor}]; em dinheiro o valor e o entregue. Preco e custo lidos no servidor.
- public.lucro_vendas(p_loja, p_de, p_ate): so Dono; devolve total, custo e lucro por venda.

## Testes SQL (T9) - resultados
Corridos com role authenticated numa transacao revertida (dono, caixa, armazem da loja 1; dono da loja 2).
- 1.5 kg x 5.500 = 8.250: aprovado. pcs com 1.5 recusado; kg com 1.5 aceite.
- 3.000 dinheiro + 5.250 TPA fecha; dinheiro 1.000 numa venda de 700 da troco 300 e so 700 entram no caixa.
- Fiado sem cliente recusado; com cliente grava o fiado e nao entra no caixa.
- Stock insuficiente e falha a meio: nada gravado. Duas vendas seguidas: stock 10 - 1.5 - 2 = 6.5.
- Lucro 5.700 igual ao esperado; caixa dinheiro 3.700 e TPA 16.250.
- Isolamento entre lojas e papeis: caixa nao le custo, nao apaga vendas, nao ve lucro; armazem nao vende nem ve vendas, clientes ou caixa.
- Nota: DELETE de caixa em clientes nao da erro, mas sem politica de delete apaga 0 linhas.

## Testes do calculo na app
- 9 verificacoes aprovadas em Node (features/vendas/calculo.test.ts).

## get_advisors (seguranca)
- Sem erros. Avisos 0029 de confirmar_venda e lucro_vendas intencionais (execute revogado a anon e public, papel validado na funcao).

## Decisoes
- Vendas em espera: localStorage por loja (gestao-ia:vendas-espera:<loja>).
- Calculo em inteiros: centimos e milesimas.
- A unidade vem do produto; o servidor valida contra produtos.unidade.
- Custo protegido por privilegio de coluna; Dono le lucro por lucro_vendas.
- Escrita em vendas, itens, pagamentos e caixa so por confirmar_venda.
- pagamentos_venda guarda o dinheiro liquido (sem troco).
- Base da A trazida por merge da main para a branch.

## Bloqueios e riscos
- Sem bloqueios da Fase 1.
- A chave secreta do Supabase foi partilhada no chat (aviso da A): rodar.
- O teste do utilizador cobriu as telas; a rota de DELETE de clientes pelo Caixa nao da erro (ver nota nos testes).

## Notas para a Fase 2
- Fiado a receber por cliente: soma de pagamentos_venda com metodo 'fiado' por vendas.cliente_id. O pagamento parcial entra em caixa_movimentos (metodo) sem criar venda; guardar em tabela propria.
- Caixa por metodo: caixa_movimentos.metodo; hoje so existem entradas de venda. Saidas e fecho precisam de nova migracao (faixa propria).
- Lucro: lucro_vendas(p_loja, de, ate) para o Dono. O Dashboard pode somar vendas e caixa_movimentos por criado_em (fuso Africa/Luanda).
- Produtos para venda: vista produtos_venda (sem custo).

## Proximo passo
- Fase 2: pagamento de fiados, Caixa (fecho, saidas), Dashboard e Relatorios.
