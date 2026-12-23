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
- Cores (identidade da Sessao J, fonte docs/identidade/fase1/identidade.md; tokens aplicados em tailwind.config.ts): bege #F8FAFC fundo, carvao #0B3F43 texto e numeros, verde (teal) #0F766E acao principal e lucro, vermelho #B4534B alerta, cinza #E2E8E6 bordas, branco #FFFFFF superficie dos cartoes. Dinheiro sempre na cor do texto, sem excecao. Maximo de 3 cores por ecra (fundo, texto e acao); o alerta so se acrescenta quando necessario. O alerta (#B4534B) so e permitido em: falta de stock, validade vencida ou a 7 dias ou menos, atraso de pagamento, atraso de funcionario (entrada depois do inicio do turno mais a tolerancia, so para o Dono, sempre com a palavra Atraso e icone), erros de formulario e prejuizo (barra e palavra do cartao de lucro). Nao e permitido em valores em Kz, em Despesas, em Vendas nem como decoracao. Emerald (#10B981) e dourado (#D4A017) da identidade nao estao nos tokens e nao se usam em fluxos operacionais. Paleta anterior (historico): #F5F0E8, #1E1E1E, #0E9A6B, #D64545, #E8E2D6.
- Cor do lucro (Sessao K, opcao B, decisao do Dono em 2026-12-20; substitui as regras anteriores de fundo colorido do lucro e de cor por metrica): todo o valor em Kz fica na cor do texto (#0B3F43), sem excecoes. O cartao de lucro (Lucro de Hoje e Visao do Dia/Semana/Mes, no Dashboard e nos Relatorios) tem fundo branco e borda neutra como os restantes cartoes, com uma barra vertical de 4 px na margem esquerda: teal #0F766E com seta para cima e a palavra Lucro quando o lucro e positivo; alerta #B4534B com seta para baixo, a palavra Prejuizo e o sinal menos no numero quando e negativo; cinzento neutro com traco e a palavra Sem lucro quando e zero. Nao ha amarelo nem excecao de cor fora da paleta acima. Vendas e Despesas nao levam cor nem marcador. Nos graficos, o Lucro e linha cheia teal e as Vendas linha tracejada na cor do texto, com legenda abaixo; as barras de Despesas sao cinzento neutro (despesa nao e prejuizo). A cor nunca e o unico sinal: cada estado leva palavra e icone. O aviso de vendas sem custo e um cartao neutro com icone. Implementacao: estadoLucro, barraLucro, rotuloLucro e iconeLucro em features/relatorios/apresentacao.ts; BarraLucro e SinalLucro em features/relatorios/cartao-lucro.tsx. Outras sessoes que mostrem lucro devem reutilizar estas pecas.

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

## Fase 2 - Sessao F (Dashboard e Relatorios), migracoes 0600 e 0601

A F nao cria tabelas nem altera as de A, B, C, D ou E. So le. Migracoes 0600_dashboard_relatorios e 0601_ligar_caixa_fiados (0300 ja pertence a D). Pastas: /app (Dashboard), /app/relatorios, /features/relatorios.

### Funcoes de leitura da F (todas SECURITY DEFINER, search_path vazio, papel validado, execute revogado a anon)
- dashboard_resumo(p_loja, p_agora) returns (vendas_hoje, lucro_hoje, caixa, vendas_sem_custo): dono e caixa. Para o caixa, lucro_hoje e vendas_sem_custo vem nulos. Hoje = dia em Africa/Luanda.
- relatorio_mes(p_loja, p_agora) returns (vendas, custo, despesas, lucro, vendas_sem_custo, produtos_sem_custo): so dono. Lucro = Venda - Custo - Despesas, so com itens com custo.
- top_produtos_lucro(p_loja, p_agora, p_limite): so dono; ordena por lucro, nao por vendas; produtos sem custo ficam fora.
- produtos_sem_custo(p_loja): so dono.
- alertas_loja(p_loja, p_agora, p_dias_parado, p_dias_validade): dono, caixa e armazem. Tipos: 'falta' (stock total 0), 'validade' (expira em ate p_dias_validade dias; valor negativo = vencido), 'parado' (so dono; sem vendas ha p_dias_parado dias ou mais).

### Parametros
- Produto parado: X = 30 dias (features/relatorios/config.ts, DIAS_PARADO). Validade proxima: 30 dias (DIAS_VALIDADE).
- Item sem custo = custo_unitario 0: nao entra no lucro e aparece no aviso 'sem custo nao ha lucro'. Por isso o lucro da F pode diferir de lucro_vendas (C), que inclui esses itens.
- Caixa do Dashboard = dinheiro de hoje (entradas menos saidas em dinheiro). TPA e transferencia sao banco e ficam fora.

### Leituras isoladas (ligadas a D e E em 0601; sem execute para authenticated e anon)
- f_ler_despesas(p_loja, p_de, p_ate): soma das saidas do Caixa (caixa_movimentos origem 'saida', D). Nao existe tabela de despesas separada.
- f_ler_caixa_fechado(p_loja, p_dia): existe fecho_caixa ativo (reaberto_em nulo) nesse dia (D).
- f_ler_pagamentos_clientes(p_loja, p_de, p_ate): soma de caixa_movimentos origem 'recebimento_cliente' (D e E).
- f_ler_total_a_receber(p_loja): total_a_receber(p_loja) (E).
Caso uma sessao mude estas tabelas ou funcoes, so estas quatro funcoes precisam de ser atualizadas.

### Ainda nao mostrado na interface
Caixa fechado, Pagamentos de Clientes e Total a receber estao ligados no SQL, mas o Dashboard so tem 3 numeros (regra de Hick e Miller). Despesas aparece na Visao do Mes.

## Sessao K (Dashboard e Relatorios: organizacao), migracoes k_0900 a k_0903

Todas aplicadas em producao com aprovacao explicita do Dono e so de leitura (nenhuma altera tabelas). Mesmas regras de relatorio_mes: itens com custo_unitario > 0 entram no lucro, despesas = saidas do Caixa via f_ler_despesas, fuso Africa/Luanda. Leitura em features/relatorios/dados.ts.

- k_0900 relatorio_semanas(p_loja, p_agora) returns (semana, vendas, lucro, despesas): so dono, aplicada a 2026-12-19 (proposta em docs/propostas/K-0900_relatorio_semanas.sql). Semanas do mes corrente: Sem1 dias 1-7, Sem2 8-14, Sem3 15-21, Sem4 dia 22 ate ao fim do mes. A soma das 4 semanas coincide com o mes (lerSemanas).
- k_0901 relatorio_dia(p_loja, p_agora) returns (vendas, lucro, despesas): so dono, valores de hoje (lerDia).
- k_0902 dashboard_resumo ajustada: o lucro_hoje do Dono passa a descontar as despesas do dia (Lucro = Venda - Custo - Despesas, como no mes). O Caixa continua sem ver lucro (lucro_hoje e vendas_sem_custo nulos).
- k_0903 relatorio_serie(p_loja, p_modo, p_agora) returns (ordem, rotulo, vendas, lucro, despesas): so dono, aplicada a 2026-12-20 (proposta em docs/propostas/K-0903_relatorio_serie.sql). p_modo 'mes' = Sem1..Sem4; 'semana' = um ponto por dia do bloco de 7 dias que contem hoje; 'dia' = hoje em 8 blocos de 3 horas (00h a 21h). Blocos que ainda nao comecaram devolvem nulo, nunca zero. A soma dos pontos de cada periodo coincide com relatorio_mes, relatorio_semanas e relatorio_dia (lerSerie).

Interface: Dashboard e Relatorios usam Ver mais. Os Relatorios tem Dia, Semana e Mes; a Visao e os dois graficos (Vendas vs Lucro e Despesas) acompanham o periodo escolhido, trocados no cliente sem pedido nem botao Calcular. Se uma serie nao existir, o grafico mostra 'Dados deste periodo ainda nao disponiveis' e nunca inventa valores. Alertas ligam a acao (Sem stock a Entrada; validade e parado a Gerir Mercadorias), so para Dono e Armazem; nunca ao Caixa.

### Filtro de periodos dos Relatorios (Sessao M)

Decisao do Dono em 2026-12-23. Proposta aprovada, ainda nao aplicada em producao (docs/propostas/M-relatorio_filtro.sql e docs/propostas/M-relatorio_filtro.md). As migracoes ficam na faixa 1200 em diante, depois da 1100-1199 da Sessao H, e so se aplicam em producao com aprovacao explicita do Dono.

- Interface: os Relatorios passam a ter dois seletores lado a lado, unidade (Dia, Mes, Ano) e periodos (um ou varios). Sem Semana. Selecao inicial: o mes corrente. A Visao e os dois graficos mostram so a selecao, sem botao Calcular.
- relatorio_filtro(p_loja, p_unidade, p_datas, p_agora) returns (ordem, rotulo, inicio, vendas, lucro, despesas): so dono, so leitura, mesmas regras de lucro de relatorio_mes. Varios periodos: um ponto por periodo. Um so: dia em 8 blocos de 3 horas, mes em Sem1 a Sem4, ano em 12 meses. Periodos futuros devolvem nulo, nunca zero. Limites por pedido: 31 dias, 24 meses ou 10 anos.
- relatorio_inicio(p_loja) returns date: primeira data com atividade da loja, so dono; serve o segundo seletor.
- Ate a interface mudar, os botoes Dia, Semana e Mes e as funcoes k_0900 a k_0903 continuam em vigor.

## Fase 3 - Sessao N (Funcionarios: turnos, tolerancia e entradas), migracao 1005

Decisao do Dono em 2026-12-22. A migracao 1005 so se aplica em producao com aprovacao explicita do Dono. Nao altera tabelas de A a K; usa funcionarios e funcionarios_auditoria da Sessao N (1000-1004).

- Turnos: cada loja define os seus turnos em Definicoes, so o Dono. Cada turno tem nome, hora de inicio, hora de fim (hora local Africa/Luanda) e estado ativo. Um turno com funcionarios ou entradas associadas nao se apaga, so se desativa.
- Tolerancia: um unico valor, em minutos, para a loja toda. So o Dono altera.
- Entrada: o proprio funcionario marca a sua entrada num botao principal grande em baixo, 'Marcar entrada'. A hora e a do servidor, nunca a do telemovel. Uma entrada por funcionario, dia e turno. Escrita so por uma funcao security definer propria (marcar_entrada), sem insert direto. Os registos de entrada nunca se editam nem se apagam. Uma entrada fora do horario do turno e aceite e fica registada como fora do turno.
- Atraso: a entrada conta como atraso quando a hora marcada passa do inicio do turno mais a tolerancia. O alerta de atraso e so para o Dono, com a palavra Atraso e icone (a cor nunca e o unico sinal).
- Auditoria: as alteracoes aos turnos e a tolerancia ficam no historico de auditoria da Sessao N, com a mesma regra da Fase 2: so se acrescenta e so o Dono le.
- Permissoes: o Caixa e o Armazem so marcam a propria entrada e nao veem alertas de atraso nem a configuracao de turnos.

### Turnos que passam a meia-noite
- Um turno passa a meia-noite quando a hora de fim e anterior a hora de inicio (por exemplo 22:00 a 06:00): termina no dia seguinte. Hora de fim igual a de inicio nao e permitida.
- O dia do turno e o dia em que o turno comeca. Uma entrada entre as 00:00 e a hora de fim pertence ao turno iniciado na vespera (entrada as 01:00 conta para o dia anterior). Antes da hora de inicio, no mesmo dia, a entrada e do turno que comeca nesse dia e fica fora do turno.
- A unicidade 'uma entrada por funcionario, dia e turno' usa o dia do turno: nao ha duas entradas do mesmo turno iniciado no mesmo dia, mesmo que passem a meia-noite.
- O atraso conta em minutos desde o inicio do turno desse dia do turno, menos a tolerancia, calculado no servidor em Africa/Luanda. Fica guardado na entrada (atraso_min) com a tolerancia em vigor nesse momento: mudar a tolerancia depois nao altera entradas antigas. Dentro da tolerancia o atraso e 0.
- Uma entrada antes do inicio ou depois do fim do turno (incluindo o fim do dia seguinte nos turnos de meia-noite) fica como fora do turno, sem atraso.
- O alerta de atraso e o historico agrupam as entradas pelo dia do turno e nao pelo dia civil.
- O turno do funcionario e a coluna funcionarios.turno_id. A coluna de texto funcionarios.turno (manha, tarde, dia_todo) fica como estava e nao e usada para turnos novos.

## Fase 3 - Sessao H (Melhorias operacionais e informacao nos ecras), migracoes 1100-1199

Proposta, a aguardar OK do Dono antes de implementar. Parte da main atual. Nao confundir com o trabalho anterior da H (vendas em espera, extras do Dashboard, historico de fechos, editar/transferir mercadorias e lista de compras), ja integrado nos PR #9 e #10 com as migracoes 0800-0804, que se mantem. Intervalos ja usados: 0001-0700, 0800-0804, k_0900-k_0903, 1000-1005.

### Objetivo
O Dono ve em cada ecra o que precisa para decidir (o que repor, o que esta parado, quem deve, quanto lucrou), sem sair do fluxo atual.

### Ecras
- Mercadorias, lista (/mercadorias): mostra o estado de cada produto: stock por armazem, dias de validade e as palavras Falta ou Parado quando se aplicam; a margem de lucro so ao Dono. Acao principal: Entrada de mercadoria.
- Vendas, carrinho (/vendas): produto, quantidade e total juntos; aviso de stock insuficiente; aviso de preco abaixo do custo e margem do item so ao Dono (o Caixa nunca ve custo nem margem, nem por aviso). Acao principal: Confirmar venda.
- Clientes, aba Fiados (/clientes): mostra o ultimo pagamento (ou 'Sem pagamentos'), deve, pago e falta juntos e os dias de atraso. Acao principal: Registar pagamento.
- Relatorios (/relatorios): lista de reposicao (produtos com falta ou pouco stock) e produtos mais lucrativos, por lucro e nao por vendas. Acao principal: Ver mais.
- Regras: maximo de 7 elementos por ecra, o resto em Ver mais; 1 acao principal por ecra.

### Dados e migracoes
- So leitura. Sem tabelas novas e sem nova escrita em tabelas existentes. Nao altera tabelas de A a K nem de N.
- Funcoes novas, se necessarias, so de leitura (por exemplo lista_reposicao(p_loja)): SECURITY DEFINER, search_path vazio, execute revogado a anon, papel validado, no intervalo 1100-1199.
- confirmar_venda continua a ser o unico ponto que efetiva vendas. Pagamentos de Clientes nao contam como venda nem alteram Lucro = Venda - Custo - Despesas.

### Permissoes
- Dono: ve tudo, incluindo margem, lucro e lista de reposicao.
- Caixa: vende e ve o caixa. Nao ve margem, lucro, custo nem lista de reposicao. Nao apaga.
- Armazem: so mexe em Mercadorias. Ve stock e validade, nao ve margem.

### Pastas e exclusoes
- Pode alterar: /app/mercadorias, /app/vendas, /app/clientes, /app/relatorios e as respetivas pastas em /features.
- Fica de fora: Caixa e fecho, funcionarios e turnos, Definicoes, identidade visual e escrita em qualquer tabela existente. O fecho do Caixa entra so na regressao do fluxo existente.

### Regras fixas
- Identidade da Sessao J: 3 cores por ecra, alerta so nos casos deste contrato, dinheiro sempre na cor do texto. O aviso de preco abaixo do custo leva texto e icone e nao acrescenta um novo uso da cor de alerta.
- A cor nunca e o unico sinal: palavra e icone. Kz, fuso Africa/Luanda, RLS com e_membro(loja_id). Totais atualizam na hora, sem botao Calcular.

### Producao e dados
- Dados reais de lojas nao permitidos: nao existe backup com restauro testado (pendente da Sessao G). A H corre so com dados de teste.
- Migracoes em producao e merge so com aprovacao explicita e separada do Dono.

### Criterio de conclusao
- Testes automaticos a passar, incluindo permissoes por papel.
- Fluxo principal verificado no browser com dados de teste: entrada de mercadoria, venda, fiado, pagamento parcial e fecho do Caixa.
- Evidencias no PR e docs/progresso/H-*.md atualizado.
