# Sessao F - Dashboard e Relatorios (Fase 2)

## Estado geral
- Progresso: 5%
- Fase: arranque. Branch feat/dashboard-relatorios criada da main (0b6cd86). Leitura de contrato e progresso A, B e C feita. D-caixa.md e E-fiados.md ainda nao existem.

## Checklist
- [x] T1 Documento de progresso (2026-12-17 WAT)
- [ ] T2 Migracao 0300: funcoes SQL de leitura (hoje, mes, top produtos, alertas, sem custo)
- [ ] T3 Funcoes isoladas de leitura para D e E (devolvem 0 ou vazio)
- [ ] T4 Dashboard (3 numeros, + Nova Venda, Ver mais, max 7 elementos)
- [ ] T5 Relatorios (Visao do Mes, Top Produtos por Lucro, Alertas, aviso sem custo)
- [ ] T6 Permissoes no servidor (dono, caixa, armazem) e por loja
- [ ] T7 Testes SQL (loja de teste, transacao revertida)
- [ ] T8 Testes da app, tipos e build
- [ ] T9 Validacao no browser em ecra movel: entrar, Dashboard, Ver mais, Relatorios
- [ ] T10 Preview READY
- [ ] T11 Contrato atualizado (funcoes de leitura, X dias, o que falta de D e E)
- [ ] T12 PR para main com resultados e passos de validacao

## Criterios de aceitacao
- Lucro de hoje = 5.700 Kz com os valores de teste da Sessao C.
- Prejuizo a vermelho; loja sem vendas mostra zeros sem erros.
- Produto sem custo fora do lucro, com aviso "sem custo nao ha lucro".
- Produto parado, validade proxima e falta de stock aparecem nos alertas.
- Top Produtos por Lucro difere da ordem por vendas num caso de teste.
- Troca de dia em Luanda (Africa/Luanda) correta.
- Caixa e Armazem nao veem custo nem lucro (SQL e browser); loja nao ve dados de outra.
- Testes de BD e app, tipos e build sem erros.
- Fluxo movel validado no browser.

## Base verificada
- A, B e C ja mergeadas na main (PRs #2, #3, #4). Existem lucro_vendas(p_loja,p_de,p_ate) so Dono, vendas, itens_venda (custo_unitario), pagamentos_venda, caixa_movimentos (com metodo), produtos, stock_armazem.
- Componentes: Button, Card, Valor, BarraProgresso, Badge, BarraNavegacao, BotaoNovaVenda; sessao via exigirContexto.

## Por ligar (D e E)
- Despesas (D): mostrar 0 Kz.
- Caixa fechado (D), Pagamentos de Clientes e Total a receber (E): zero ou vazio.

## Decisoes
- X dias para produto parado: proposta 30 (a guardar no contrato).
- Dinheiro em numeric(14,2); calculos em centimos inteiros.

## Migracoes
- Nenhuma aplicada ainda. Faixa 0300-0399.

## Testes
- Nenhum corrido ainda.

## Registo (mais recente primeiro)
- 2026-12-17 12:40 WAT - Branch criada e documento inicial.

## Preview e PR
- Preview: por criar.
- PR: por abrir.
- Merge: nao confirmado.
