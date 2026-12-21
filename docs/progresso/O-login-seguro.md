# Sessao O - Login seguro e recuperacao de senha

## Estado (2026-12-21, 23:25 WAT)
Branch feat/o-fase1-acesso criada a partir da main (747ea55). Sem codigo e sem migracoes.

## Decisoes do Dono
- Entrada so com email e senha.
- Servicos gratuitos apenas: Supabase Auth, GitHub Actions, Vercel.
- 21/12: o Resend foi dispensado. Sem dominio proprio (so gestao-ia-seven.vercel.app) nao ha forma gratuita de enviar a destinatarios externos. Opcao escolhida: recuperacao so por senha temporaria gerada pelo Dono, sem email e sem SMTP.
- Pendente de aprovacao do Dono: alteracao ao docs/CONTRATO.md se a paleta do pedido (#F5F0E8...) substituir a do contrato (#F8FAFC, #0B3F43, #0F766E, #B4534B, #E2E8E6).

## Verificacao so de leitura
Supabase (projeto Gestao IA, ACTIVE_HEALTHY):
- 25 migracoes registadas; ultima 1003_equipa_contactos.
- 17 tabelas em public, todas com RLS activo.
- Aviso: auth_leaked_password_protection desligado.
- Aviso: 42 funcoes SECURITY DEFINER executaveis por authenticated (a rever na Fase 2).
- Definicoes do Auth (SMTP, validade do codigo, redirecionamentos) nao lidas: so o painel as mostra.
- Backup: nao existia no ultimo registo (risco aceite pelo Dono). A confirmar antes de migrar.

Vercel (projeto gestao-ia), so nomes das variaveis:
- NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY (publicas por desenho).
- SUPABASE_SECRET_KEY (sensivel; producao e preview; encriptada em development).
- Nenhum segredo com prefixo NEXT_PUBLIC_.
- Dominio unico: gestao-ia-seven.vercel.app.

Codigo:
- package.json pede next ^15.1.0; versao instalada a confirmar no lockfile (minimo 15.2.3).
- Sem scripts lint nem testes de interface.
- Middleware, cookies de sessao e Server Actions: por rever.

## Credencial exposta
Sem registo de rotacao em docs/. NAO CONFIRMADA. O Dono tem de a rodar antes de qualquer migracao.

## Plano revisto (sem email)
- Fase 1: regra de senha longa e Unicode; activar protecao contra senhas comprometidas; cookies e Next >= 15.2.3; lista de redirecionamentos.
- Fase 2: camada central de acesso; RLS e testes; limite de tentativas; Zod e CSRF; MFA TOTP do Dono com codigos de recuperacao; suspensao imediata; auditoria so de acrescentar.
- Fase 3: senha temporaria gerada pelo Dono (expira, troca obrigatoria no primeiro acesso, auditada). Dono sem acesso: codigos de recuperacao do MFA. Sem recuperacao por email.
- Fase 4: testes e evidencias a 390 e 1440 px.
