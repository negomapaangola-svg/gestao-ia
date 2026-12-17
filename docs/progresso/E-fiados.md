# Progresso - Sessao E (Clientes e Fiados)

## Estado geral
80% - Base de dados em producao e testada; telas no preview; PR #5 aberto como rascunho. Faltam: validacao no browser movel (precisa de sessao), teste de concorrencia com o fecho e leitura do resultado do GitHub Actions. Nao esta concluida.

## Checklist
- [x] E1 Branch feat/fiados e este documento
- [x] E2 Leitura de CONTRATO.md e progresso A, C e D
- [x] E3 Confirmado no codigo: fiado = pagamentos_venda metodo 'fiado' + vendas.cliente_id; /clientes minima existia
- [x] E4 Migracoes 0400 e 0401 aplicadas em producao (aprovadas pelo Fred)
- [x] E5 Testes SQL (transaccoes revertidas) - ver resultados
- [x] E6 Lista de Clientes e aba Fiado
- [x] E7 Criar/editar cliente
- [x] E8 Detalhe do cliente
- [x] E9 Registar pagamento
- [x] E10 Ligacao ao Caixa (origem recebimento_cliente)
- [x] E11 CONTRATO.md atualizado
- [~] E12 Tipos e build OK no Vercel (449b75e e ec237c4); testes de calculo e GitHub Actions por confirmar
- [ ] E13 Validacao no browser movel
- [x] E14 PR #5 aberto (rascunho, sem merge)
- [ ] E15 Merge (registar so quando confirmado)

## Criterios de aceitacao
- [x] Fiado 12.000 com 5.000 deixa Falta 7.000; depois 7.000 deixa Falta 0 e sai da lista (SQL)
- [x] Pagamento acima do que falta recusado (SQL, 7.001 sobre 7.000)
- [x] Pagamento com dia fechado recusado com mensagem clara (SQL)
- [ ] Pagamento concorrente ao fecho: a funcao bloqueia a linha da loja como fechar_caixa; teste concorrente por fazer
- [x] Lista ordenada por maior atraso (SQL: 10 dias antes de 2 dias)
- [x] Total a receber correto (SQL: 13.000 = 1.000 existentes + 12.000 de teste)
- [x] Recebimento nao aumenta Vendas nem caixa de vendas (SQL)
- [x] Funcao SECURITY DEFINER, search_path fixo, papel verificado, execute revogado a anon, sem escrita direta (anon recusado em SQL)
- [x] Separacao entre lojas (SQL: dono de outra loja nao ve clientes, nao lista, nao paga)
- [x] Papeis (SQL): caixa paga, nao chama lucro_vendas, nao apaga; armazem sem lista, sem pagamento, ve 0 clientes
- [x] Sem apagar cliente com historico de fiado (trigger, SQL)
- [ ] Fluxo no browser movel: entrar, vender a fiado, abrir Clientes, pagamento parcial, ver a falta
- [ ] Testes de app e build verdes no GitHub Actions (build e tipos verdes no Vercel)
- [x] Preview funcional e PR aberto sem merge

## Decisoes
- Migracoes da E em 0400-0499; pagamentos em tabela propria recebimentos_fiado.
- Atraso por abatimento dos recebimentos as vendas mais antigas primeiro.
- Fred autorizou aplicar migracoes direto em producao e usar GitHub Actions.
- Testes SQL em producao sempre em transaccao revertida (utilizadores e loja de teste criados e descartados na mesma transaccao).

## Migracoes
- 0400_fiados (aplicada 2026-12-17)
- 0401_fiados_corrige_data_operacional (aplicada 2026-12-17): data_operacional de caixa_movimentos e coluna gerada; erro apanhado no primeiro teste.

## Commits, preview e PR
- 449b75e telas, acoes, testes, workflow CI, 0401
- ec237c4 0400, contrato, scripts e progresso
- Preview: https://gestao-ia-git-feat-fiados-negomapaangola-svg.vercel.app (dpl_Ci8EkXozeHXYactTZpVbr8CHpY1Y, READY)
- PR: https://github.com/negomapaangola-svg/gestao-ia/pull/5 (rascunho)

## Bloqueios
- Validacao no browser: falta sessao iniciada e loja de teste com stock; as credenciais sao do Fred.
- Resultado do GitHub Actions nao e legivel com as ferramentas desta sessao.
