# Progresso - Sessao C (Vendas e clientes minimo)

## Estado geral
10% - Fase: migracao 0200 aplicada. Bloqueada em T2 (funcao) e T3-T11 por dependencias das Sessoes A e B.

## Checklist
- [x] T1 Documento de progresso (2026-12-17 00:10 WAT)
- [ ] T2 Migracoes 0200-0299 (0200 tabelas+RLS feita 00:20 WAT; falta confirmar_venda e FK de produtos)
- [ ] T3 Tela 1 Escolher produto
- [ ] T4 Tela 2 Quantidade e unidade
- [ ] T5 Tela 3 Pagamento dividido
- [ ] T6 Tela 4 Confirmar
- [ ] T7 Clientes minimo
- [ ] T8 Tipos TypeScript
- [ ] T9 Testes
- [ ] T10 Deploy
- [ ] T11 Pull request

## Registo
- 2026-12-17 00:20 - Migracao 0200_vendas_tabelas aplicada e guardada. Tabelas: clientes, vendas, itens_venda, pagamentos_venda, caixa_movimentos (com coluna metodo).
- 2026-12-17 00:10 - Criado este documento.

## Decisoes
- caixa_movimentos.metodo ('dinheiro','tpa','transferencia'), para a Fase 2. Contrato precisa de ser atualizado (pendente).
- itens_venda.produto_id sem FK ate B criar produtos; FK na migracao 0201.
- Custo protegido: o papel authenticated nao tem SELECT na coluna custo_unitario; o Dono le o lucro por funcao security definer (a criar). Escrita em vendas, itens, pagamentos e caixa so por confirmar_venda.
- Vendas em espera: localStorage no dispositivo (planeado).

## Bloqueios e riscos
- Sessao A: tabelas e funcoes de base existem no Supabase, mas feat/fundacao ainda so tem README, docs e supabase: sem app Next.js, sem /components/ui, sem login.
- Sessao B: produtos e stock_armazem nao existem; sem notas para a Sessao C.

## Notas para a Fase 2
- Fiado = soma de pagamentos_venda com metodo 'fiado'. Caixa por metodo via caixa_movimentos.metodo.

## Proximo passo
- Aguardar produtos e stock_armazem (B) e a app base (A); depois migracao 0201 com confirmar_venda, UI e testes.
