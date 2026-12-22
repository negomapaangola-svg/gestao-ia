# Sessao O - Login seguro e recuperacao de senha

## Estado (2026-12-22, 00:05 WAT)
Fase 1 (base de acesso, sem email) pronta para aprovacao de merge. PR #33 (rascunho), branch feat/o-fase1-acesso, ultimo commit a002b5f.

## Decisoes do Dono
- Entrada so com email e senha. Servicos gratuitos: Supabase Auth, GitHub Actions, Vercel.
- 21/12: Resend dispensado. Sem dominio proprio (so gestao-ia-seven.vercel.app) nao ha envio gratuito a destinatarios externos. Recuperacao so por senha temporaria gerada pelo Dono, sem email e sem SMTP.
- 21/12: credencial exposta NAO rodada, por decisao do Dono. Risco aceite.
- 21/12: sem computador; backup por CLI nao e possivel. Antes de qualquer migracao (Fase 2 em diante) tem de existir alternativa.
- Pendente: paleta do pedido (#F5F0E8...) vs paleta do contrato (#F8FAFC, #0B3F43, #0F766E, #B4534B, #E2E8E6). Usa-se a do contrato ate haver aprovacao de alteracao.

## Fase 1 - o que foi feito
- lib/seguranca/senha.ts: minimo 12, maximo 128 caracteres; aceita espacos e Unicode; sem regras de simbolos. 6 testes em lib/seguranca/senha.test.ts.
- Regra ligada ao servidor e aos formularios de Trocar palavra-passe e Novo funcionario (substitui o minimo de 8).
- scripts/verificar-seguranca.mjs: falha se Next < 15.2.3 ou se houver NEXT_PUBLIC_ com nome de segredo. Passo novo em qualidade.yml.
- Painel do Supabase (feito pelo Dono): minimo de senha 12 e lista de redirecionamentos so com producao e previews.

## Evidencias das tres camadas (commit a002b5f)
- GitHub: qualidade, verificar, sql, e2e e Vercel Preview Comments com sucesso. e2e concluido a 2026-12-21 22:47 UTC.
- Vercel: deployment dpl_Agsv2N7doKKLiN1ni1LCGhsauAjf READY (preview da branch).
- Supabase: Fase sem migracao; 25 migracoes registadas, ultima 1003_equipa_contactos. Avisos de seguranca de 21/12: protecao contra senhas comprometidas desligada (so plano Pro, risco aceite) e 42 funcoes SECURITY DEFINER executaveis por authenticated (a rever na Fase 2).
- Testes manuais no preview: o Dono confirmou que as configuracoes do painel e o fluxo funcionaram. Capturas a 390 e 1440 px: nao feitas (sem computador).

## Feedback de palavra-passe (PR #49, 2026-12-22)
- Branch feat/o-feedback-senha, PR #49 em rascunho. Commits: 25dda3b (componente InputPalavraPasse), 12cab75 (ligado a Trocar palavra-passe e Novo funcionario), d4ae8b7 (correcao).
- Aviso em tempo real: indicacao fixa "Use de 12 a 128 caracteres." e mensagem que muda entre "Use pelo menos 12 caracteres." e "Comprimento valido.". Regra do servidor inalterada.
- Falha encontrada pelo Dono no preview (captura de ecra): o erro antigo do servidor ficava visivel ao lado de "Comprimento valido." depois de a submissao limpar o formulario. Corrigida em d4ae8b7: o erro do servidor so aparece ate o utilizador voltar a editar e o aviso do campo limpa-se com o formulario.
- Teste no preview de d4ae8b7 (Vercel: deployment concluido a 2026-12-22 17:12 UTC): o Dono testou e confirmou que funcionou. Confirmacao reportada, nao verificada de forma independente; formularios e cenarios exatos nao detalhados.
- Limitacao: o componente nao usa minLength/maxLength nativos; a validacao continua no servidor (avaliarSenha), tambem no campo Repetir.
- Nenhum funcionario real criado e nenhuma palavra-passe de producao alterada. Aguarda aprovacao do Dono para sair de rascunho e merge.

## Pendente para as fases seguintes
- Fase 2: camada central de acesso, limite de tentativas, Zod e CSRF, MFA TOTP do Dono, suspensao imediata com revogacao de sessoes, auditoria so de acrescentar. Exige migracoes e backup.
- Fase 3: senha temporaria com expiracao e auditoria; documento de recuperacao do Dono por codigos MFA.
- Fase 4: testes e evidencias.
