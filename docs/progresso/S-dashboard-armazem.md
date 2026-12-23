# S - Inicio do Armazem igual ao do Caixa

Estado: PR aberto. Migracao 1105 ja aplicada em producao (23/12/2026, com backup).

## O que muda
- O Armazem volta a ter Inicio: barra Inicio, Mercadorias, Alertas, Mais. Entrada em /.
- Inicio igual ao do Caixa: Vendas de Hoje, Caixa e, em Ver mais, Caixa e Clientes e Alertas. Sem Lucro de Hoje, sem Visao do Mes e sem botao Nova venda.
- Migracao 1105: dashboard_resumo e resumo_extra aceitam armazem. O lucro continua so para o Dono.

## Testes
- supabase/tests/1105_dashboard_armazem.test.sql (termina em ROLLBACK).
- e2e 03 e 05 ajustados: o Armazem entra em / e os enderecos bloqueados redirecionam para /.

## Pendente
- Testar em producao os tres papeis: Dono ve lucro, Caixa nao ve e Armazem ve o Inicio sem lucro.
- Registar a divergencia preexistente de dashboard_resumo em producao (desconta despesas e nao constava do repositorio).
- Capturas de evidencia a 390 e 1440 px com o Armazem.
- Decisao registada: o Armazem ve dinheiro (vendas, caixa em dinheiro, total a receber), por pedido do utilizador.