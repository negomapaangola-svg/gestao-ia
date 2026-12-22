# Sessao O - Login seguro e recuperacao de senha

## Estado (2026-12-22, 10:10 WAT)
Fase 1 (base de acesso, sem email) integrada na main e em producao. PR #33 (commit de merge 5a8ef5a) e PR #36 (commit de merge a15e2c0), ambos em squash e com os cinco checks verdes. Deployment de producao dpl_HcgBziWpZjZA1G7ZNg5Tztjy7yVN (commit a15e2c0) em READY.

## Decisoes do Dono
- Entrada so com email e senha. Servicos gratuitos: Supabase Auth, GitHub Actions, Vercel.
- 21/12: Resend dispensado. Sem dominio proprio (so gestao-ia-seven.vercel.app) nao ha envio gratuito a destinatarios externos. Recuperacao so por senha temporaria gerada pelo Dono, sem email e sem SMTP.
- 21/12: credencial exposta NAO rodada, por decisao do Dono. Risco aceite.
- 21/12: sem computador; backup por CLI nao e possivel. Antes de qualquer migracao (Fase 2 em diante) tem de existir alternativa.
- 22/12: registo publico fechado por decisao do Dono. Contas novas so pelo Dono (funcionarios) ou por administrador no painel do Supabase.
- Pendente: paleta do pedido (#F5F0E8...) vs paleta do contrato (#F8FAFC, #0B3F43, #0F766E, #B4534B, #E2E8E6). Usa-se a do contrato ate haver aprovacao de alteracao.

## Fase 1 - o que foi feito
- lib/seguranca/senha.ts: minimo 12, maximo 128 caracteres; aceita espacos e Unicode; sem regras de simbolos. 6 testes em lib/seguranca/senha.test.ts.
- Regra ligada ao servidor e aos formularios de Trocar palavra-passe e Novo funcionario (substitui o minimo de 8).
- scripts/verificar-seguranca.mjs: falha se Next < 15.2.3 ou se houver NEXT_PUBLIC_ com nome de segredo. Passo novo em qualidade.yml.
- Painel do Supabase (feito pelo Dono): minimo de senha 12 e lista de redirecionamentos so com producao e previews.
- PR #36: removida a acao registar (ainda aceitava 8 caracteres); /registo redireciona para /login e saiu das rotas publicas; o link Criar conta saiu do login. Sem migracao.
- e2e: o primeiro teste de 01-fundacao-mercadorias usava /registo e falhou no PR #36 (os testes seguintes dependem dele). Corrigido no commit 87ebee3: a conta passa a ser criada pela API de administracao e ha um teste novo que confirma o registo fechado.

## Evidencias das tres camadas
- GitHub: PR #33 e PR #36 com qualidade, verificar, sql, e2e e Vercel Preview Comments com sucesso. e2e do PR #36 verde no commit 87ebee3 (23:41 a 23:45 UTC de 21/12) depois de uma falha no commit 9cdc000.
- Vercel: producao dpl_HcgBziWpZjZA1G7ZNg5Tztjy7yVN READY (commit a15e2c0). Preview anterior dpl_Agsv2N7doKKLiN1ni1LCGhsauAjf READY.
- Supabase: Fase sem migracao; 25 migracoes registadas, ultima 1003_equipa_contactos (leitura de 21/12). Avisos de seguranca de 21/12: protecao contra senhas comprometidas desligada (so plano Pro, risco aceite) e 42 funcoes SECURITY DEFINER executaveis por authenticated (a rever na Fase 2).
- Nao verificado: /registo em producao no browser (so confirmado por teste e2e no CI); capturas a 390 e 1440 px (sem computador). Os ficheiros e2e 02, 03 e 04 nao foram lidos; passaram no CI.

## Pendente para as fases seguintes
- Feedback de forca da senha na hora nos formularios.
- Fase 2: camada central de acesso (ja existe getContexto/exigirContexto em lib/sessao.ts; rever as acoes de vendas, caixa e mercadorias), limite de tentativas de login, Zod e CSRF, cookies HttpOnly/Secure (por confirmar), MFA TOTP do Dono, suspensao imediata com revogacao de sessoes, auditoria so de acrescentar. Exige migracoes e backup.
- Backup antes da Fase 2: workflow manual no GitHub Actions com segredo da ligacao a base de dados; precisa de aprovacao do Dono.
- Fase 3: senha temporaria com expiracao e auditoria; documento de recuperacao do Dono por codigos MFA.
- Fase 4: testes e evidencias.
