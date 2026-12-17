# Progresso - Sessao C (Vendas e clientes minimo)

## Estado geral
85% - Fase: codigo, base de dados e deploy prontos. Falta o teste ponta a ponta no browser (precisa de sessao de utilizador) e a decisao de merge depois da Sessao B.

## Checklist
- [x] T1 Documento de progresso (2026-12-17 00:10 WAT)
- [x] T2 Migracoes 0200 e 0201 aplicadas e guardadas; get_advisors corrido (2026-12-17 09:50 WAT)
- [x] T3 Tela 1 Escolher produto (2026-12-17 10:05 WAT)
- [x] T4 Tela 2 Quantidade e unidade (2026-12-17 10:05 WAT)
- [x] T5 Tela 3 Pagamento dividido (2026-12-17 10:05 WAT)
- [x] T6 Tela 4 Confirmar (2026-12-17 10:05 WAT)
- [x] T7 Clientes minimo (2026-12-17 10:05 WAT)
- [x] T8 Tipos TypeScript (2026-12-17 09:55 WAT)
- [ ] T9 Testes: SQL aprovados; calculo da app aprovado; falta o teste ponta a ponta no browser com login
- [x] T10 Deploy: dpl_DRet8np7NsR8U5ywsR3xpDqgLVXS READY (commit 32b6316, build e tipos sem erros, /login 200) (2026-12-17 10:00 WAT)
- [x] T11 Pull request #4 aberto, sem merge (2026-12-17 09:58 WAT)

## Registo
- 2026-12-17 10:02 - Deploy READY na feat/vendas depois de trazer a main (Sessao A ja mergeada, PR #2) para a branch. Link: https://gestao-ia-git-feat-vendas-negomapaangola-svg.vercel.app
- 2026-12-17 09:58 - PR #4 aberto e branch atualizada com a main (commit 32b6316). A base da A veio por merge da main, sem copias manuais.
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
- 3.000 dinheiro + 5.250 TPA: fecha, troco 0. Dinheiro 1.000 numa venda de 700: troco 300, so 700 entram no caixa.
- Fiado sem cliente recusado; com cliente grava o fiado e nao cria movimento de caixa.
- Stock insuficiente e falha a meio (pagamento invalido): nada gravado, vendas e stock iguais.
- Duas vendas seguidas: stock 10 - 1.5 - 2 = 6.5.
- Lucro 5.700 igual ao esperado; caixa dinheiro 3.700 e TPA 16.250.
- Isolamento: caixa nao vende na loja 2; dono da loja 2 ve 0 vendas da loja 1.
- Caixa: nao le custo_unitario, nao apaga vendas (permission denied), nao chama lucro_vendas; cria clientes.
- Armazem: nao vende; ve 0 linhas em vendas, clientes, caixa e pagamentos.
- Nota: DELETE de caixa em clientes nao da erro, mas sem politica de delete apaga 0 linhas.

## Testes do calculo na app
- 9 verificacoes aprovadas em Node (features/vendas/calculo.test.ts): 1,5 kg x 5.500 = 8.250 Kz; pcs rejeita 1.5; 0,1 + 0,2 kg sem erro de virgula; pagamentos, troco e fiado.

## get_advisors (seguranca)
- Sem erros. Avisos 0029 de funcoes security definer executaveis por authenticated: confirmar_venda e lucro_vendas intencionais (execute revogado a anon e public, papel validado dentro da funcao). As restantes sao de A e B.

## Decisoes
- Vendas em espera: localStorage por loja (gestao-ia:vendas-espera:<loja>). Sem servidor.
- Calculo em inteiros: centimos e milesimas.
- A unidade vem do produto; o servidor valida contra produtos.unidade.
- Custo protegido por privilegio de coluna; Dono le lucro por lucro_vendas.
- Escrita em vendas, itens, pagamentos e caixa so por confirmar_venda.
- pagamentos_venda guarda o dinheiro liquido (sem troco).
- Base da A trazida por merge da main para a branch (a A ja esta mergeada).

## Bloqueios e riscos
- Sessao B: migracao 0100 aplicada, mas as telas de Mercadorias e o documento ainda estao incompletos; o PR da B nao foi mergeado. Merge da C so depois da B.
- Teste ponta a ponta no browser nao feito: precisa de conta e loja com stock (criar via Mercadorias, B) e sessao iniciada.
- A chave secreta do Supabase foi partilhada no chat (aviso da A): rodar.

## Notas para a Fase 2
- Fiado a receber por cliente: soma de pagamentos_venda com metodo 'fiado' por vendas.cliente_id.
- Caixa por metodo: caixa_movimentos.metodo; so existem entradas de venda.
- Lucro: lucro_vendas(p_loja, de, ate) para o Dono.

## Proximo passo
- Teste no browser com stock real depois da B; merge da C depois da B.
