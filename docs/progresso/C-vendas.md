# Progresso - Sessao C (Vendas e clientes minimo)

## Estado geral
65% - Fase: telas escritas (T3-T7). Faltam copiar a base da A para o deploy (T10), testes na app e PR (T11).

## Checklist
- [x] T1 Documento de progresso (2026-12-17 00:10 WAT)
- [x] T2 Migracoes 0200 e 0201 aplicadas e guardadas; get_advisors corrido (2026-12-17 09:50 WAT)
- [x] T3 Tela 1 Escolher produto: pesquisa, lista (vista produtos_venda), carrinho, aba Em espera (2026-12-17 10:05 WAT)
- [x] T4 Tela 2 Quantidade e unidade: pcs inteiro, kg/ltrs decimal, total na hora (2026-12-17 10:05 WAT)
- [x] T5 Tela 3 Pagamento dividido com barra Pago / Falta pagar (2026-12-17 10:05 WAT)
- [x] T6 Tela 4 Confirmar com troco, fiado com cliente e cliente novo (2026-12-17 10:05 WAT)
- [x] T7 Clientes minimo: lista com divida e adicionar (2026-12-17 10:05 WAT)
- [x] T8 Tipos TypeScript: gerados; subconjunto da C em features/vendas/tipos.ts (2026-12-17 09:55 WAT)
- [ ] T9 Testes: SQL feitos; calculo da app testado (9 verificacoes); falta o teste ponta a ponta no browser
- [ ] T10 Deploy
- [ ] T11 Pull request

## Registo
- 2026-12-17 10:05 - Telas e logica. Ficheiros: app/vendas/page.tsx, app/clientes/page.tsx, features/vendas/vendas-cliente.tsx, features/vendas/clientes-cliente.tsx, features/vendas/calculo.ts, features/vendas/calculo.test.ts.
- 2026-12-17 09:55 - Migracao 0201 guardada (FK de produto_id, confirmar_venda, lucro_vendas), tipos, contrato atualizado (coluna metodo).
- 2026-12-17 09:52 - Testes SQL numa transacao revertida. Sem dados de teste na base.
- 2026-12-17 09:48 - Migracao 0201_confirmar_venda aplicada no Supabase.
- 2026-12-17 00:20 - Migracao 0200_vendas_tabelas aplicada e guardada.
- 2026-12-17 00:10 - Criado este documento.

## Alteracao ao contrato
- caixa_movimentos ganha a coluna metodo ('dinheiro','tpa','transferencia'), para a Fase 2 separar o Caixa por metodo. Ja feita em docs/CONTRATO.md.

## Funcoes
- public.confirmar_venda(p_loja uuid, p_itens jsonb, p_pagamentos jsonb, p_cliente uuid default null) returns jsonb {venda_id, total, troco, fiado}. Itens: [{produto_id, armazem_id, quantidade}]. Pagamentos: [{metodo, valor}]; em dinheiro o valor e o entregue pelo cliente. Preco e custo lidos no servidor.
- public.lucro_vendas(p_loja uuid, p_de timestamptz, p_ate timestamptz): so Dono; devolve total, custo e lucro por venda.

## Testes SQL (T9) - resultados
Corridos como utilizadores reais (role authenticated) numa transacao revertida: dono, caixa e armazem da loja 1 e dono da loja 2.
- 1.5 kg x 5.500 = 8.250: aprovado.
- pcs com 1.5: recusado. kg com 1.5: aceite.
- 3.000 dinheiro + 5.250 TPA: fecha certo, troco 0.
- Dinheiro 1.000 numa venda de 700: troco 300; so 700 entram no caixa.
- Fiado sem cliente: recusado. Fiado com cliente: grava pagamentos_venda 'fiado' e nao cria movimento de caixa.
- Stock insuficiente: recusado; vendas e stock iguais antes e depois.
- Falha a meio (pagamento invalido depois de baixar o stock dos itens): tudo reverte; vendas=3 e stock iguais.
- Duas vendas seguidas do mesmo produto: stock 10 - 1.5 - 2 = 6.5.
- Lucro = 5.700, igual ao esperado; caixa dinheiro 3.700 e TPA 16.250, iguais ao esperado.
- Isolamento: caixa nao vende na loja 2; dono da loja 2 ve 0 vendas da loja 1.
- Caixa: ve vendas e movimentos, cria clientes, nao le custo_unitario (permission denied), nao apaga vendas (permission denied), nao chama lucro_vendas.
- Caixa e DELETE em clientes: sem erro mas a RLS nao tem politica de delete para o caixa, por isso apaga 0 linhas (a confirmar em teste proprio).
- Armazem: nao vende; ve 0 linhas em vendas, clientes, caixa e pagamentos.

## Testes do calculo na app
- 9 verificacoes aprovadas (corridas em Node): 1,5 kg x 5.500 = 8.250 Kz; pcs rejeita 1.5; 0,1 + 0,2 kg x 100 = 30 sem erro de virgula; pagamento 3.000 + 5.250 fecha; troco; fiado com resto; banco acima do total e invalido.

## get_advisors (seguranca)
- Sem erros. 6 avisos 0029 (funcoes security definer executaveis por authenticated). confirmar_venda e lucro_vendas sao intencionais: execute revogado a anon e public, validam o papel dentro da funcao. As restantes sao das Sessoes A e B.

## Decisoes
- Vendas em espera: localStorage no dispositivo, por loja (chave gestao-ia:vendas-espera:<loja>). Sem servidor.
- Calculo em inteiros: centimos e milesimas. Sem virgula flutuante.
- A unidade vem do produto (nao se muda na venda): o servidor valida contra produtos.unidade.
- itens_venda.produto_id sem FK ate a B ter produtos; FK adicionada na 0201.
- Custo protegido: authenticated nao tem SELECT em itens_venda.custo_unitario; o Dono le o lucro por lucro_vendas.
- Escrita em vendas, itens, pagamentos e caixa so por confirmar_venda.
- pagamentos_venda guarda o dinheiro liquido (sem troco).

## Bloqueios e riscos
- Sessao A: PR #2 aberto, sem merge; /login dava 500. A feat/vendas ainda nao tem a app base; vai ser copiada identica da feat/fundacao para o deploy.
- Sessao B: migracao 0100 aplicada; sem telas. A C usa a vista produtos_venda.
- Codigo ainda nao compilado: o build na Vercel vai validar.

## Notas para a Fase 2
- Fiado a receber por cliente: soma de pagamentos_venda com metodo 'fiado' por vendas.cliente_id.
- Caixa por metodo: caixa_movimentos.metodo; so entradas de venda existem por agora.
- Lucro: lucro_vendas(p_loja, de, ate) para o Dono.

## Proximo passo
- Copiar a base da A, deploy e correcao de build, teste no browser, PR.
