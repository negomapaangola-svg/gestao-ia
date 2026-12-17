# Progresso - Sessao C (Vendas e clientes minimo)

## Estado geral
45% - Fase: base de dados concluida e testada (T2, T8 parcial, testes SQL da T9). Faltam telas (T3-T7), deploy (T10) e PR (T11).

## Checklist
- [x] T1 Documento de progresso (2026-12-17 00:10 WAT)
- [x] T2 Migracoes 0200 e 0201 aplicadas e guardadas; get_advisors corrido (2026-12-17 09:50 WAT)
- [ ] T3 Tela 1 Escolher produto
- [ ] T4 Tela 2 Quantidade e unidade
- [ ] T5 Tela 3 Pagamento dividido
- [ ] T6 Tela 4 Confirmar
- [ ] T7 Clientes minimo
- [x] T8 Tipos TypeScript: gerados; subconjunto da C em features/vendas/tipos.ts (2026-12-17 09:55 WAT)
- [ ] T9 Testes: SQL feitos (09:52 WAT); faltam os testes na aplicacao
- [ ] T10 Deploy
- [ ] T11 Pull request

## Registo
- 2026-12-17 09:55 - Migracao 0201 guardada (FK de produto_id, confirmar_venda, lucro_vendas), tipos, contrato atualizado (coluna metodo). Ficheiros: supabase/migrations/0201_confirmar_venda.sql, features/vendas/tipos.ts, docs/CONTRATO.md.
- 2026-12-17 09:52 - Testes SQL numa transacao revertida. Sem dados de teste na base.
- 2026-12-17 09:48 - Migracao 0201_confirmar_venda aplicada no Supabase.
- 2026-12-17 00:20 - Migracao 0200_vendas_tabelas aplicada e guardada.
- 2026-12-17 00:10 - Criado este documento.

## Alteracao ao contrato
- caixa_movimentos ganha a coluna metodo ('dinheiro','tpa','transferencia'), para a Fase 2 separar o Caixa por metodo. Alteracao minima, ja feita em docs/CONTRATO.md.

## Funcoes
- public.confirmar_venda(p_loja uuid, p_itens jsonb, p_pagamentos jsonb, p_cliente uuid default null) returns jsonb {venda_id, total, troco, fiado}. Itens: [{produto_id, armazem_id, quantidade}]. Pagamentos: [{metodo, valor}], em dinheiro o valor e o entregue pelo cliente. O preco e o custo sao lidos no servidor.
- public.lucro_vendas(p_loja uuid, p_de timestamptz, p_ate timestamptz): so Dono; devolve total, custo e lucro por venda.

## Testes SQL (T9) - resultados
Corridos como utilizadores reais (role authenticated) numa transacao revertida: dono, caixa e armazem da loja 1 e dono da loja 2.
- 1.5 kg x 5.500 = 8.250: aprovado.
- pcs com 1.5: recusado. kg com 1.5: aceite.
- 3.000 dinheiro + 5.250 TPA: fecha certo, troco 0.
- Dinheiro 1.000 numa venda de 700: troco 300; so 700 entram no caixa.
- Fiado sem cliente: recusado. Fiado com cliente: grava pagamentos_venda 'fiado' e nao cria movimento de caixa.
- Stock insuficiente: recusado; vendas e stock iguais antes e depois.
- Falha a meio (2.o item valido e pagamento invalido depois de baixar o stock do 1.o item): tudo reverte; vendas=3 e stock iguais.
- Duas vendas seguidas do mesmo produto: stock 10 - 1.5 - 2 = 6.5.
- Lucro (soma quantidade x (preco - custo)) = 5.700, igual ao esperado; caixa dinheiro 3.700 e TPA 16.250, iguais ao esperado.
- Isolamento: caixa nao vende na loja 2; dono da loja 2 ve 0 vendas da loja 1.
- Caixa: ve vendas e movimentos, cria clientes, nao le custo_unitario (permission denied), nao apaga vendas (permission denied), nao chama lucro_vendas.
- Caixa e clientes: o DELETE nao da erro mas a RLS nao tem politica de delete para o caixa, por isso apaga 0 linhas (a verificar em teste proprio).
- Armazem: nao vende; ve 0 linhas em vendas, clientes, caixa e pagamentos.

## get_advisors (seguranca)
- Sem erros. 6 avisos 0029 (funcoes security definer executaveis por authenticated). confirmar_venda e lucro_vendas sao intencionais: execute revogado a anon e public, validam o papel dentro da funcao. As restantes sao das Sessoes A e B.

## Decisoes
- itens_venda.produto_id sem FK ate a B ter produtos; FK adicionada na 0201.
- Custo protegido: authenticated nao tem SELECT em itens_venda.custo_unitario; o Dono le o lucro por lucro_vendas.
- Escrita em vendas, itens, pagamentos e caixa so por confirmar_venda.
- pagamentos_venda guarda o dinheiro liquido (sem troco), por isso a soma dos pagamentos e igual ao total.
- Vendas em espera: localStorage no dispositivo (sem servidor, sem custo).

## Bloqueios e riscos
- Sessao A: PR #2 aberto, sem merge. A branch feat/vendas ainda nao tem a app base (nem components/ui nem lib). Para o deploy e preciso copiar os ficheiros da feat/fundacao, identicos.
- Sessao B: migracao 0100 aplicada; sem telas, sem T6 concluida. A C usa a vista produtos_venda.

## Notas para a Fase 2
- Fiado a receber por cliente: soma de pagamentos_venda com metodo 'fiado' por vendas.cliente_id.
- Caixa por metodo: caixa_movimentos.metodo; so entradas de venda existem por agora.
- Lucro: lucro_vendas(p_loja, de, ate) para o Dono.

## Proximo passo
- Copiar a base da A, criar /app/vendas, /app/clientes e a logica em /features/vendas; depois deploy e PR.
