# Contrato da Fase 1 - Gestao IA

Este ficheiro e a fonte unica de verdade entre as 3 sessoes. Qualquer mudanca aqui exige acordo das 3.

## Sessoes e branches

| Sessao | Branch | Pastas | Migracoes |
|---|---|---|---|
| A - Fundacao | feat/fundacao | /app/(auth), /app/definicoes, /components/ui, /lib | 0001-0099 |
| B - Mercadorias | feat/mercadorias | /app/mercadorias, /features/mercadorias | 0100-0199 |
| C - Vendas e clientes | feat/vendas | /app/vendas, /app/clientes, /features/vendas | 0200-0299 |

Ordem de merge: A, depois B, depois C. Cada sessao so altera as suas pastas e tabelas.

## Regras globais

- Moeda: Kz. Dinheiro em numeric(14,2).
- Quantidades: numeric(14,3).
- Unidades: 'pcs' (so inteiros), 'kg' e 'ltrs' (decimais).
- Toda a tabela de negocio tem loja_id uuid e RLS ativo com public.e_membro(loja_id).
- Chaves primarias: uuid com gen_random_uuid().
- Fuso: Africa/Luanda.
- Papeis: dono, caixa, armazem. Caixa nao ve lucro nem apaga. Armazem so mexe em Mercadorias.
- Cores: #F5F0E8 fundo, #1E1E1E texto e numeros, #0E9A6B acao principal e lucro. Vermelho #D64545 so para alerta. Bordas #E8E2D6.

## Tabelas por dona

A: lojas(id, nome, dono_id), membros(loja_id, user_id, papel), armazens(id, loja_id, nome) - por defeito 'Loja' e 'Casa'. Funcao public.e_membro(p_loja uuid).

B: produtos(id, loja_id, nome, unidade, preco_custo, preco_venda, validade, ativo), stock_armazem(produto_id, armazem_id, loja_id, quantidade), entradas_stock(id, loja_id, produto_id, armazem_id, quantidade, custo, preco_venda, validade).

C: clientes(id, loja_id, nome, telefone), vendas(id, loja_id, cliente_id, total, criado_por, criado_em), itens_venda(id, loja_id, venda_id, produto_id, armazem_id, quantidade, preco_unitario, custo_unitario), pagamentos_venda(id, loja_id, venda_id, metodo, valor) com metodo em ('dinheiro','tpa','transferencia','fiado'), caixa_movimentos(id, loja_id, tipo, metodo, valor, descricao, venda_id, criado_em) com metodo em ('dinheiro','tpa','transferencia') e tipo em ('entrada','saida').

## Funcao partilhada

confirmar_venda(...) - dona: C. Numa so transacao: grava venda, itens e pagamentos, baixa stock_armazem, regista caixa_movimentos. Fiado exige cliente_id. Guarda custo_unitario no item para o lucro.

## Dependencias

- B e C dependem de lojas, membros, armazens e e_membro() (A).
- C depende de produtos e stock_armazem (B). Ate la, C usa dados de teste.

## Fora da Fase 1

Fecho de caixa, pagamento de fiados, Dashboard, Relatorios, Backup (Fases 2 e 3).

## Fase 2 - Sessao D (Caixa), migracoes 0300 e 0301

caixa_movimentos ganha: origem ('venda','saida','recebimento_cliente'), cliente_id, criado_por, data_operacional (date, Africa/Luanda, gerada de criado_em). Coerencia obrigatoria por constraint:
- venda: tipo entrada, venda_id obrigatorio, metodo obrigatorio. Escrita so por confirmar_venda.
- saida: tipo saida, metodo dinheiro, sem venda_id, motivo obrigatorio em descricao. Escrita so por registar_saida(p_loja, p_valor, p_motivo).
- recebimento_cliente: tipo entrada, metodo (dinheiro/tpa/transferencia), cliente_id obrigatorio, sem venda_id.

fecho_caixa(loja_id, data, sistema_dinheiro, contado, diferenca, motivo, sistema_tpa, sistema_transferencia, pagamentos_clientes, fechado_por, fechado_em, reaberto_em, reaberto_por, motivo_reabertura). Um so fecho ATIVO (reaberto_em nulo) por loja e data. Escrita so por fechar_caixa(p_loja, p_contado, p_motivo, p_data) e reabrir_caixa(p_loja, p_motivo, p_data). Os fechos nunca sao apagados nem alterados, a nao ser a marca de reabertura.

Reabertura: so o Dono, com motivo obrigatorio. Depois de reabrir, o dia volta a aceitar movimentos ate novo fecho; o fecho reaberto fica como historico e deixa de contar.

Dinheiro fisico = entradas em dinheiro (vendas + recebimentos em dinheiro) - saidas. TPA e transferencia sao banco e nunca entram na contagem fisica.

### O que a Sessao E deve fazer (recebimentos de fiado)
- Cada recebimento = uma linha em caixa_movimentos com tipo 'entrada', origem 'recebimento_cliente', cliente_id, metodo (dinheiro, tpa ou transferencia), valor, venda_id nulo. Nao criar linha em vendas nem pagamentos_venda: nao conta como venda nova.
- Fazer isto numa funcao security definer propria (papel dono ou caixa), na mesma transacao que atualiza a divida. Nao inserir direto.
- O trigger bloquear_dia_fechado recusa o insert se existir fecho ativo para o dia da loja; a E deve mostrar essa mensagem e nao tentar contornar. Se o Dono reabrir o dia, o recebimento volta a ser aceite.
- O recebimento entra uma so vez: em caixa_resumo.pagamentos_clientes (todos os metodos) e, se em dinheiro, no dinheiro fisico. Nao somar de novo a vendas.

### Totais para a Sessao F
- public.caixa_resumo(p_loja, p_data): dinheiro_vendas, tpa, transferencia (so vendas), recebimentos_dinheiro, pagamentos_clientes (todos os metodos), saidas_dinheiro, dinheiro_fisico, fechado (so conta fecho ativo).
- Vendas = caixa_movimentos origem 'venda' (ou tabela vendas); recebimentos = origem 'recebimento_cliente'; nunca somar entre si.
- Para dias fechados, usar so fechos com reaberto_em nulo; fechos reabertos sao historico.

## Fase 2 - Sessao E (Clientes e Fiados), migracoes 0400-0402

Tabela nova: recebimentos_fiado(id, loja_id, cliente_id, valor, metodo, caixa_movimento_id, data_operacional, criado_por, criado_em). Sem escrita direta: so por registar_pagamento_fiado.

Divida do cliente = soma de pagamentos_venda com metodo 'fiado' (por vendas.cliente_id) menos a soma de recebimentos_fiado. Atraso: os recebimentos abatem as vendas a fiado mais antigas primeiro; dias_atraso conta desde a venda mais antiga ainda em aberto (Africa/Luanda).

### Como o recebimento e lancado no Caixa
registar_pagamento_fiado(p_loja, p_cliente, p_valor, p_metodo): SECURITY DEFINER, search_path vazio, execute revogado a anon, so dono e caixa. Na mesma transacao: bloqueia a linha da loja (como fechar_caixa), recusa se existir fecho ATIVO (reaberto_em nulo) do dia de hoje, recusa valor acima da falta, insere caixa_movimentos (tipo 'entrada', origem 'recebimento_cliente', metodo, cliente_id, venda_id nulo) e a linha em recebimentos_fiado. Nao toca em vendas, itens nem pagamentos_venda, por isso nao altera Vendas nem Lucro. data_operacional de caixa_movimentos e gerada.

### Funcoes de leitura para a Sessao F (Total a receber)
- total_a_receber(p_loja) returns numeric.
- fiado_clientes(p_loja) returns (cliente_id, nome, telefone, deve, pago, falta, desde, dias_atraso), por maior atraso; so clientes com falta > 0.
- saldo_fiado_cliente(p_loja, p_cliente) returns (deve, pago, falta).
- historico_cliente(p_loja, p_cliente) returns (tipo 'compra'|'pagamento', data, valor, metodo, ref_id).
Todas so para dono e caixa. Tambem: editar_cliente(p_loja, p_cliente, p_nome, p_telefone) e um trigger que impede apagar clientes com historico de fiado.
