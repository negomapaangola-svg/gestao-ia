# Progresso - Sessao E (Clientes e Fiados)

## Estado geral
60% - Migracoes 0400 e 0401 aplicadas em producao e testadas em SQL. Telas e CI no commit 449b75e; build Vercel de feat/fiados passou (compilacao e tipos). Faltam: validacao no browser movel, testes de papeis/lojas/ordem/concorrencia, PR e resultado do GitHub Actions.

## Checklist
- [x] E1 Branch feat/fiados e este documento
- [x] E2 Leitura de CONTRATO.md e progresso A, C e D
- [x] E3 Confirmado no codigo: fiado = pagamentos_venda metodo 'fiado' + vendas.cliente_id; /clientes minima existia
- [x] E4 Migracoes 0400 e 0401 (producao, aprovadas pelo Fred)
- [~] E5 Testes SQL: feitos 12.000 com 5.000 e 7.000, acima da falta, dia fechado, vendas/caixa de vendas inalterados, apagar cliente; por fazer: ordem por atraso, lojas, papeis, concorrencia
- [x] E6 Lista de Clientes e aba Fiado
- [x] E7 Criar/editar cliente
- [x] E8 Detalhe do cliente
- [x] E9 Registar pagamento
- [x] E10 Ligacao ao Caixa (origem recebimento_cliente, D ja em producao)
- [x] E11 CONTRATO.md atualizado
- [~] E12 Testes de app, tipos e build: build e tipos OK no Vercel; testes de calculo e GitHub Actions por confirmar
- [ ] E13 Validacao no browser movel (precisa de sessao iniciada e conta de teste com stock)
- [ ] E14 PR para main
- [ ] E15 Merge (registar so quando confirmado)

## Criterios de aceitacao
- [x] Fiado 12.000 com 5.000 deixa Falta 7.000; depois 7.000 deixa Falta 0 e sai da lista (SQL)
- [x] Pagamento acima do que falta recusado (SQL)
- [x] Pagamento com dia fechado recusado com mensagem clara (SQL)
- [ ] Pagamento concorrente ao fecho (a funcao bloqueia a linha da loja como fechar_caixa; por testar)
- [ ] Lista ordenada por maior atraso; Total a receber correto com varios clientes (total 13.000 = 1.000 existentes + 12.000 de teste, verificado)
- [x] Recebimento nao aumenta Vendas nem caixa de vendas (SQL)
- [x] Funcao SECURITY DEFINER, search_path fixo, papel verificado, execute revogado a anon, sem escrita direta
- [ ] Separacao entre lojas
- [ ] Papeis: caixa sem custo/lucro e sem apagar; armazem sem acesso
- [x] Sem apagar cliente com fiado (trigger testado)
- [ ] Fluxo no browser movel
- [ ] Testes de BD e app, tipos e build verdes no GitHub Actions
- [ ] PR aberto sem merge

## Decisoes
- Migracoes da E em 0400-0499; pagamentos em tabela propria recebimentos_fiado.
- Atraso por abatimento dos recebimentos as vendas mais antigas primeiro.
- Fred autorizou aplicar migracoes direto em producao e usar GitHub Actions.
- Testes SQL em producao feitos sempre em transacao revertida.

## Migracoes
- 0400_fiados (aplicada 2026-12-17)
- 0401_fiados_corrige_data_operacional (aplicada 2026-12-17): data_operacional de caixa_movimentos e coluna gerada.

## Commits, preview e PR
- 449b75e telas, acoes, testes, workflow CI, 0401
- Preview: https://gestao-ia-git-feat-fiados-negomapaangola-svg.vercel.app (dpl_EsXnJgDEqbXZmYBdcLSTdcpvf6nr, build concluido)
- PR: por abrir

## Bloqueios
- Validacao no browser: falta sessao iniciada e conta de teste com stock.
