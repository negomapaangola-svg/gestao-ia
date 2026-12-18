# Sessao G - Definicoes, seguranca e backup

## Estado geral
- Progresso: PARCIAL. Sessao G NAO concluida.
- PR #8 integrado na main por squash (commit aea8f7e) em 2026-12-18 09:48 WAT.
- Ambiente: producao Supabase Gestao IA (ilvwgmttdcrbhgepfpfi). Nao existe ambiente de teste nem de restauro.

## Checklist
- [x] Contrato e registos A a F lidos (2026-12-17)
- [x] Branch feat/sessao-g-definicoes-seguranca criada a partir da main (2026-12-17 22:40 WAT)
- [x] Migracao 0700_definicoes_loja escrita e aplicada em PRODUCAO (versao 20261217215910), a pedido do dono do projeto, sem teste previo isolado
- [x] Ecra /definicoes/loja, Server Action e alertas com parametros da loja (commit c64a8d5)
- [x] Teste SQL escrito: supabase/tests/0700_definicoes_loja.test.sql (NAO executado)
- [x] Verificacao em producao, so leitura (2026-12-17 23:14 WAT): 1 loja, 1 linha em definicoes_loja, 0 lojas sem definicoes, RLS ativo, so politica SELECT para authenticated, triggers armazens_so_nome e lojas_definicoes_inicial presentes, funcoes da 0700 sem execute para anon
- [x] Preview dpl_44G7sMRctn8fZBqrqkjcfnHNYmaP (commit 8e151ec): estado READY (2026-12-18 09:4x WAT)
- [x] Testes manuais no preview feitos pelo dono do projeto (2026-12-18). O resultado detalhado por caso nao foi registado aqui.
- [x] PR #8 com merge na main: aea8f7e
- [x] Deployment de producao criado: dpl_FLaSnwFifkgexqjVjJC1xugQqSkr (commit aea8f7e). Estado no momento do registo: BUILDING. Falta confirmar READY e testar em producao.
- [ ] Confirmar deployment de producao READY e testar /definicoes/loja em producao
- [ ] Executar o teste SQL de papeis e isolamento
- [ ] Tipos, testes automaticos, npm ci e regressao do fluxo principal (sem terminal)
- [ ] Backup automatico documentado e restauro testado em ambiente isolado
- [ ] package-lock.json e npm ci

## Decisoes do dono do projeto (2026-12-17 e 2026-12-18)
- Chave SUPABASE_SECRET_KEY: NAO sera rodada nem revogada. Risco aceite: a chave foi partilhada no chat na Sessao A. Consequencia: a Sessao G nao pode ser declarada concluida pela regra de conclusao original.
- SMTP proprio: fora do ambito. Mantem-se o servico de e-mail integrado do Supabase, que so envia para membros da equipa da organizacao e com limite de 2 e-mails por hora. A confirmacao de e-mail obrigatoria nao foi ativada e o registo continua a criar contas ja confirmadas.
- Migracao 0700 aplicada diretamente em producao.
- Merge do PR #8 e deployment de producao aprovados pelo dono.

## Verificado em PRODUCAO
- list_migrations mostra 0700_definicoes_loja depois de 0601.
- get_issues (seguranca): sem erros criticos. Avisos 0029 nas funcoes SECURITY DEFINER (incluindo guardar_definicoes_loja e alertas_loja, que validam o papel dentro da funcao). Aviso: protecao contra palavras-passe comprometidas desativada.
- Leitura da 0700 descrita no checklist.

## NAO verificado
- Comportamento das funcoes e do RLS da 0700 com Dono, Caixa, Armazem e outra loja por teste automatico (so testes manuais no preview).
- Build com npm ci e tipos fora da Vercel.
- Deployment de producao em READY e fluxo principal em producao.

## Riscos em aberto
- Chave exposta nao rodada.
- Registo sem confirmacao de e-mail.
- Protecao de palavras-passe comprometidas desativada.
- Sem restauro testado: dados reais de lojas so devem entrar depois de validar o restauro.
- O preview usou a mesma base de producao.

## Reversao
- Codigo: request_rollback para o deployment de producao anterior, ou reverter o commit aea8f7e.
- Base de dados: ver o comentario no fim de supabase/migrations/0700_definicoes_loja.sql.
