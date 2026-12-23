# S - Inicio do Armazem igual ao do Caixa

Estado: PR em rascunho. Migracao 1105 por aplicar em producao (aprovada pelo utilizador; falta backup e aplicacao).

## O que muda
- O Armazem volta a ter Inicio: barra Inicio, Mercadorias, Alertas, Mais. Entrada em /.
- Inicio igual ao do Caixa: Vendas de Hoje, Caixa e, em Ver mais, Caixa e Clientes e Alertas. Sem Lucro de Hoje, sem Visao do Mes e sem botao Nova venda.
- Migracao 1105: dashboard_resumo e resumo_extra aceitam armazem. O lucro continua so para o Dono.

## Testes
- supabase/tests/1105_dashboard_armazem.test.sql (termina em ROLLBACK).
- e2e 03 e 05 ajustados: o Armazem entra em / e os enderecos bloqueados redirecionam para /.

## Pendente
- Aplicar a 1105 em producao com aprovacao e backup, depois do merge.
- A 1105 copia o corpo das funcoes da 0600 e da 0802 do repositorio; confirmar que a producao nao diverge.
- Capturas de evidencia a 390 e 1440 px com o Armazem.
- Decisao registada: o Armazem ve dinheiro (vendas, caixa em dinheiro, total a receber), por pedido do utilizador.
