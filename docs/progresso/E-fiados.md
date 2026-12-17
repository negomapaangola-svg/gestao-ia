# Progresso - Sessao E (Clientes e Fiados)

## Estado geral
95% - Tudo demonstrado exceto o teste concorrente de um pagamento contra o fecho do Caixa. PR #5 em rascunho, sem merge.

## Checklist
- [x] E1 Branch feat/fiados e este documento
- [x] E2 Leitura de CONTRATO.md e progresso A, C e D
- [x] E3 Confirmado no codigo: fiado = pagamentos_venda metodo 'fiado' + vendas.cliente_id; /clientes minima existia
- [x] E4 Migracoes 0400 e 0401 aplicadas em producao (aprovadas pelo Fred)
- [x] E5 Testes SQL (transaccoes revertidas)
- [x] E6 Lista de Clientes e aba Fiado
- [x] E7 Criar/editar cliente
- [x] E8 Detalhe do cliente
- [x] E9 Registar pagamento
- [x] E10 Ligacao ao Caixa (origem recebimento_cliente)
- [x] E11 CONTRATO.md atualizado
- [x] E12 GitHub Actions verde no PR #5 (tsc, testes de calculo, build); build Vercel verde
- [x] E13 Validacao no telemovel feita pelo Fred a 2026-12-17 13:15 WAT (relato dele: correu tudo bem; sem capturas nem detalhe por passo)
- [x] E14 PR #5 aberto (rascunho, sem merge)
- [ ] E15 Merge (registar so quando confirmado)

## Criterios de aceitacao
- [x] Fiado 12.000 com 5.000 deixa Falta 7.000; depois 7.000 deixa Falta 0 e sai da lista (SQL)
- [x] Pagamento acima do que falta recusado (SQL, 7.001 sobre 7.000)
- [x] Pagamento com dia fechado recusado com mensagem clara (SQL)
- [ ] Pagamento concorrente ao fecho: a funcao bloqueia a linha da loja, o mesmo bloqueio de fechar_caixa, por isso os dois serializam; teste com duas sessoes em simultaneo ainda nao feito
- [x] Lista ordenada por maior atraso (SQL: 10 dias antes de 2 dias)
- [x] Total a receber correto (SQL: 13.000 = 1.000 existentes + 12.000 de teste)
- [x] Recebimento nao aumenta Vendas nem caixa de vendas (SQL)
- [x] Funcao SECURITY DEFINER, search_path fixo, papel verificado, execute revogado a anon, sem escrita direta
- [x] Separacao entre lojas (SQL)
- [x] Papeis (SQL): caixa paga, nao ve lucro, nao apaga; armazem sem acesso
- [x] Sem apagar cliente com historico de fiado (trigger, SQL)
- [x] Fluxo no telemovel: entrar, vender a fiado, abrir Clientes, pagamento parcial, ver a falta (relato do Fred)
- [x] Testes de app, tipos e build verdes (GitHub Actions e Vercel)
- [x] Preview funcional e PR aberto sem merge

## Decisoes
- Migracoes da E em 0400-0499; pagamentos em tabela propria recebimentos_fiado.
- Atraso por abatimento dos recebimentos as vendas mais antigas primeiro.
- Fred autorizou aplicar migracoes direto em producao e usar GitHub Actions.
- Testes SQL em producao sempre em transaccao revertida.

## Migracoes
- 0400_fiados (aplicada 2026-12-17)
- 0401_fiados_corrige_data_operacional (aplicada 2026-12-17): data_operacional de caixa_movimentos e coluna gerada.

## Commits, preview e PR
- 449b75e telas, acoes, testes, workflow CI, 0401
- ec237c4 0400, contrato, scripts e progresso
- cf058da progresso 80%
- Preview: https://gestao-ia-git-feat-fiados-negomapaangola-svg.vercel.app
- PR: https://github.com/negomapaangola-svg/gestao-ia/pull/5 (rascunho)

## Bloqueios
- Teste concorrente contra o fecho: precisa de duas sessoes simultaneas com dados de teste persistidos; nao e seguro fazer em producao sem uma loja de teste dedicada.
