# Sessao G - Definicoes, seguranca e backup

## Estado geral
- Progresso: PARCIAL. Sessao G NAO concluida.
- Branch: feat/sessao-g-definicoes-seguranca (a partir da main, commit 37fd5fd). PR #8 em rascunho.
- Ambiente: producao Supabase Gestao IA (ilvwgmttdcrbhgepfpfi). Nao existe ambiente de teste nem de restauro.

## Checklist
- [x] Contrato e registos A a F lidos (2026-12-17 22:3x WAT)
- [x] Branch criada (2026-12-17 22:40 WAT)
- [x] Migracao 0700_definicoes_loja escrita (commit 0993f48)
- [x] Ecra /definicoes/loja, Server Action e alertas com parametros (commit c64a8d5)
- [x] Teste SQL escrito: supabase/tests/0700_definicoes_loja.test.sql (NAO executado)
- [x] 0700 aplicada em PRODUCAO (versao 20261217215910), a pedido do dono do projeto, sem teste previo isolado
- [ ] Verificar 0700 em producao com papeis e isolamento (nao feito)
- [ ] Build, tipos, testes, browser e regressao do fluxo principal (sem terminal nem browser)
- [ ] Backup automatico documentado e restauro testado em ambiente isolado
- [ ] package-lock.json e npm ci
- [ ] Merge do PR (precisa de aprovacao do dono)

## Decisoes do dono do projeto (2026-12-17)
- Chave SUPABASE_SECRET_KEY: NAO sera rodada nem revogada. Risco aceite: a chave foi partilhada no chat na Sessao A. Consequencia: a Sessao G nao pode ser declarada concluida pela regra de conclusao original.
- SMTP proprio: fora do ambito. Mantem-se o servico de e-mail integrado do Supabase, que so envia para membros da equipa da organizacao e com limite de 2 e-mails por hora. Por isso a confirmacao de e-mail obrigatoria nao foi ativada e o registo continua a criar contas ja confirmadas.
- Migracao 0700 aplicada diretamente em producao.

## Verificado em PRODUCAO
- list_migrations mostra 0700_definicoes_loja depois de 0601.
- get_issues (seguranca): sem erros criticos. Avisos 0029 nas funcoes SECURITY DEFINER (incluindo guardar_definicoes_loja e alertas_loja, que validam o papel dentro da funcao). Aviso: protecao contra palavras-passe comprometidas desativada.

## NAO verificado
- Comportamento das funcoes e do RLS da 0700 com Dono, Caixa, Armazem e outra loja.
- Contagem de linhas em definicoes_loja.
- Ecra /definicoes/loja, build e tipos.

## Riscos em aberto
- Chave exposta nao rodada.
- Registo sem confirmacao de e-mail.
- Protecao de palavras-passe comprometidas desativada.
- Sem restauro testado: qualquer dado real so deve entrar depois de validar o restauro.
- O dados.ts novo (sem 30/30 fixos) depende da 0700, que ja esta em producao.

## Reversao
- Codigo: reverter o PR.
- Base de dados: ver o comentario no fim de supabase/migrations/0700_definicoes_loja.sql.
