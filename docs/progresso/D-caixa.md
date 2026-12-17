# Progresso - Sessao D (Caixa)

## Estado geral
5% - Branch feat/caixa criada a partir da main (0b6cd86). Leitura do contrato e das sessoes A, B e C feita. Nada implementado ainda.

## Checklist
- [x] D1 Branch feat/caixa e este documento
- [x] D2 Leitura de CONTRATO.md, progresso A/B/C e do fluxo confirmar_venda
- [ ] D3 Migracao 0300 (fecho_caixa, saidas, bloqueio do dia, funcoes)
- [ ] D4 Testes SQL em loja de teste
- [ ] D5 Caixa de Hoje (Dinheiro, TPA, Transferencia, Pagamentos de Clientes)
- [ ] D6 Movimentos e Nova Saida
- [ ] D7 Fechar Caixa
- [ ] D8 Contrato atualizado para a Sessao E e F
- [ ] D9 Testes de app, tipos e build
- [ ] D10 Validacao no browser (movel)
- [ ] D11 Preview e PR para main
- [ ] D12 Merge (registar so quando confirmado)

## Criterios de aceitacao
- [ ] Venda de 700 Kz com 1.000 Kz entregues: so 700 Kz no dinheiro do Caixa
- [ ] TPA e Transferencia fora do dinheiro fisico
- [ ] Saida de 200 Kz sobre 700 Kz deixa 500 Kz
- [ ] Saida exige valor positivo e motivo
- [ ] Fecho sem diferenca e com diferenca (motivo obrigatorio)
- [ ] Segundo fecho no mesmo dia/loja recusado
- [ ] Saida e confirmar_venda recusadas depois do fecho
- [ ] Venda/saida concorrente ao fecho nao deixa o dia inconsistente
- [ ] Separacao entre lojas e papeis (dono, caixa ok; armazem sem acesso; caixa sem custo/lucro e sem apagar)
- [ ] Dia operacional em Africa/Luanda
- [ ] Fluxo no browser em ecra movel: entrar, vender, ver movimento, saida, fechar
- [ ] Testes de BD e app, tipos e build verdes
- [ ] Preview funcional e PR aberto sem merge

## Achados do codigo (main 0b6cd86)
- confirmar_venda grava caixa_movimentos(tipo='entrada', metodo, valor, venda_id, descricao='Venda'); dinheiro usa o valor liquido (entregue - troco), TPA e transferencia tem uma linha cada; fiado nao cria movimento.
- caixa_movimentos so tem SELECT para authenticated; escrita so por funcoes security definer.
- Nao ha coluna para origem de recebimentos nem tabela de fecho.
- Papel lido por public.papel_na_loja(loja_id).

## Decisoes
- Reutilizar o fluxo de confirmar_venda; nao duplicar movimentos.
- Fecho bloqueia por loja+data (Africa/Luanda) com lock da linha da loja para serializar contra vendas e saidas.

## Migracoes
(nenhuma ainda)

## Testes
(nenhum ainda)

## Commits, preview e PR
(nenhum ainda)

## Bloqueios
- Neste ambiente so tenho acesso ao GitHub; sem shell para npm test, tsc, build ou browser. Ver mensagem ao Fred.
