# Progresso - Sessao D (Caixa)

## Estado geral
35% - Migracao 0300 aplicada e testada na base de dados (transacoes revertidas). Falta interface /caixa, testes de app, tipos, build, browser, preview e PR. Sem shell/browser neste ambiente: tsc, build e browser ficam por demonstrar.

## Checklist
- [x] D1 Branch feat/caixa e este documento (2026-12-17 12:33 WAT)
- [x] D2 Leitura de CONTRATO.md, progresso A/B/C e do fluxo confirmar_venda
- [x] D3 Migracao 0300_caixa aplicada no Supabase e guardada (2026-12-17 12:38 WAT)
- [x] D4 Testes SQL (ver abaixo); teste de concorrencia real por fazer
- [ ] D5 Caixa de Hoje (Dinheiro, TPA, Transferencia, Pagamentos de Clientes)
- [ ] D6 Movimentos e Nova Saida
- [ ] D7 Fechar Caixa
- [x] D8 Contrato atualizado para a Sessao E e F
- [ ] D9 Testes de app, tipos e build
- [ ] D10 Validacao no browser (movel)
- [ ] D11 Preview e PR para main
- [ ] D12 Merge (registar so quando confirmado)

## Criterios de aceitacao
- [x] Venda de 700 Kz com 1.000 Kz entregues: so 700 Kz no dinheiro (SQL)
- [x] TPA e Transferencia fora do dinheiro fisico (SQL)
- [x] Saida de 200 Kz sobre 700 Kz deixa 500 Kz (SQL)
- [x] Saida exige valor positivo e motivo (SQL)
- [x] Fecho sem diferenca e com diferenca; motivo em falta recusado (SQL)
- [x] Segundo fecho recusado (SQL)
- [x] Saida e confirmar_venda recusadas depois do fecho; stock inalterado (SQL)
- [ ] Venda/saida concorrente ao fecho (desenho: FOR UPDATE vs FOR SHARE na loja; teste com duas sessoes por fazer)
- [x] Separacao entre lojas e papeis na BD (armazem sem acesso; caixa sem custo, lucro nem delete)
- [x] Dia operacional em Africa/Luanda (22:59Z=16/12, 23:00Z=17/12)
- [ ] Papeis e loja validados na UI/servidor da app
- [ ] Fluxo no browser em ecra movel
- [ ] Testes de app, tipos e build verdes
- [ ] Preview funcional e PR aberto sem merge

## Achados do codigo (main 0b6cd86)
- confirmar_venda grava caixa_movimentos(tipo='entrada', metodo, valor, venda_id, descricao='Venda'); dinheiro usa o valor liquido (entregue - troco); TPA e transferencia uma linha cada; fiado nao cria movimento. Nao foi alterado.
- caixa_movimentos so tem SELECT para authenticated; escrita por funcoes security definer.

## Decisoes
- Reutilizar confirmar_venda; o bloqueio do dia e por trigger em vendas e caixa_movimentos (tambem bloqueia venda so em fiado).
- Fecho: FOR UPDATE na linha da loja; vendas/movimentos: FOR SHARE. Serializa fecho contra escritas concorrentes.
- Fecho por data Africa/Luanda; so hoje ou passado; sem reabertura; fecho imutavel por trigger.
- Saida nao e limitada pelo dinheiro do dia (nao ha saldo de abertura).
- Recebimentos: ver CONTRATO.md.

## Migracoes
- 0300_caixa (aplicada em Gestao IA ilvwgmttdcrbhgepfpfi em 2026-12-17 12:38 WAT, aprovada por Fred). Ficheiro: supabase/migrations/0300_caixa.sql.

## Testes SQL (transacao revertida, sem residuos)
- Venda 700 com 1.000: troco 300, dinheiro fisico 700.
- Venda 1.400 so TPA+Transf: dinheiro fisico 700, TPA 700, Transf 700.
- Saida 200: dinheiro fisico 500, saidas 200.
- Saida 0, negativa, sem motivo: recusadas.
- Armazem: resumo, saida, fechar recusados. Dono de outra loja: recusado e ve 0 movimentos.
- Caixa: delete negado, custo_unitario negado, lucro_vendas recusado.
- Fecho 450 vs 500 sem motivo recusado; com motivo grava dif -50; fecho exato sem motivo OK; 2.o fecho recusado.
- Apos fecho: saida e venda recusadas, stock inalterado; outra loja opera.
- Update de fecho recusado. Fronteira de dia em Luanda correta; dia seguinte livre.

## Commits, preview e PR
- 2711d0f docs inicial
- Commit da migracao, progresso e contrato (este)

## Bloqueios
- Sem shell/browser neste ambiente: tsc, build, testes de app e fluxo movel por correr.
