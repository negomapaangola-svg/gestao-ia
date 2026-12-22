# Sessao O - Login seguro e recuperacao de senha

## Estado (2026-12-22, 18:35 WAT)
Fase 1 integrada (PR #33 e PR #36). Fase 2 de seguranca em curso: migracao 1100 aplicada em producao e integrada na main pelo PR #42; migracao 1101 integrada na main pelo PR #50 e aplicada em producao. Revisao das funcoes SECURITY DEFINER ainda por concluir.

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

## Evidencias das tres camadas (Fase 1, commit a002b5f)
- GitHub: qualidade, verificar, sql, e2e e Vercel Preview Comments com sucesso. e2e concluido a 2026-12-21 22:47 UTC.
- Vercel: deployment dpl_Agsv2N7doKKLiN1ni1LCGhsauAjf READY (preview da branch).
- Supabase: Fase sem migracao; 25 migracoes registadas, ultima 1003_equipa_contactos. Avisos de seguranca de 21/12: protecao contra senhas comprometidas desligada (so plano Pro, risco aceite) e 42 funcoes SECURITY DEFINER executaveis por authenticated (a rever na Fase 2).
- Testes manuais no preview: o Dono confirmou que as configuracoes do painel e o fluxo funcionaram. Capturas a 390 e 1440 px: nao feitas (sem computador).

## Fase 2 - Migracao 1100_troca_palavra_passe_segura (2026-12-22)
Problema: concluir_troca_palavra_passe() limpava a marca trocar_palavra_passe sem prova de que a senha tinha mudado.

Correccao:
- Tabela privada public.funcionarios_senha_provisoria(user_id, hash, criado_em), RLS activo, sem acesso para anon e authenticated.
- registar_funcionario guarda o hash da senha provisoria quando o funcionario tem acesso.
- concluir_troca_palavra_passe() recusa (22023) se nao houver hash guardado ou se o hash actual for igual ao guardado; so limpa a marca de quem chama e apaga o hash quando a senha mudou.
- Teste T11 de supabase/tests/1000_equipa_acesso.test.sql reescrito: o teste antigo esperava que a marca saisse sem mudar a senha.
- Ressalva: se encrypted_password actual fosse nulo e existisse hash guardado, a funcao deixaria passar. Nao ocorre em contas normais.

Evidencias:
- GitHub: PR #42, commits bdffe06, 40b7905, 4f9a156 e 6427558; cinco checks verdes no ultimo (sql, e2e, qualidade, verificar, Vercel Preview Comments). Merge em squash na main, commit 25a0e93.
- Supabase: migracao aplicada em producao a 2026-12-22 (projecto Gestao IA), com aprovacao explicita do Dono. Verificacao: RLS activo; authenticated e anon sem leitura da tabela; anon sem execute da funcao; 0 funcionarios com marca activa e 0 hashes no momento da migracao.
- Teste em producao dentro de transaccao anulada: senha por mudar recusada (22023); tabela negada a authenticated (42501); marca mantida; marca limpa depois de mudar a senha; hash apagado. Depois do teste: 0 utilizadores @teste.local, 0 lojas de teste, 0 hashes.
- Vercel: sem alteracao de interface nesta migracao.

## Fase 2 - Migracao 1101_search_path_definer (2026-12-22)
Problema: registar_entrada_stock e listar_mercadorias_gestao eram SECURITY DEFINER com search_path=public, contra a regra do contrato (search_path vazio). A funcao de trigger bloquear_apagar_cliente_com_divida tinha execute directo.

Correccao:
- registar_entrada_stock(uuid, numeric, numeric, numeric, date, uuid, text, text) e listar_mercadorias_gestao(uuid) passam a search_path vazio; os corpos ja qualificam tudo com public.
- bloquear_apagar_cliente_com_divida(): revogado o execute a public, anon e authenticated. O trigger continua a funcionar.
- Sem DROP de funcoes.

Evidencias:
- GitHub: PR #50, commit 0582334 (migracao e supabase/tests/1101_search_path_definer.test.sql); cinco checks verdes (sql, e2e, qualidade, verificar, Vercel Preview Comments). Merge em squash na main, commit 228a730.
- Supabase: migracao aplicada em producao a 2026-12-22 (projecto Gestao IA), com aprovacao explicita do Dono. Verificacao no catalogo: as tres funcoes com search_path vazio; registar_entrada_stock e listar_mercadorias_gestao executaveis por authenticated e nao por anon; bloquear_apagar_cliente_com_divida sem execute para authenticated e anon.
- Nao feito: teste em transaccao anulada em producao. O trigger de fiado e as chamadas reais as duas funcoes de stock foram cobertos so pelo teste SQL do CI.
- Vercel: sem alteracao de interface nesta migracao.

## Revisao SECURITY DEFINER (por concluir)
- Inventario de 22/12 (antes da 1101): 57 funcoes SECURITY DEFINER em public, 43 executaveis por authenticated, 14 sem execute para esse papel, nenhuma por anon. O inventario de 21/12 indicava 42; diferenca por explicar (hipotese da migracao 1004_equipa_auditoria nao verificada).
- Corpos das funcoes ainda nao revistos na totalidade.
- registar_entrada_stock nao valida quantidade no corpo, mas entradas_stock tem CHECK (quantidade > 0), custo >= 0 e preco_venda >= 0; sem correccao SQL necessaria.
- A versao antiga de alterar_estado_funcionario com 3 argumentos continua existente; por tratar.

## Feedback de palavra-passe (2026-12-22)
- PR #49 (feat/o-feedback-senha) fechado sem merge por conflito com a main neste ficheiro. Substituido pelo PR #57 (branch feat/o-feedback-senha-2, criada a partir da main 5e16710), integrado em squash na main (commit f3d9417) a 2026-12-22, com aprovacao explicita do Dono. O codigo e o mesmo do commit d4ae8b7 do PR #49.
- Componente InputPalavraPasse nos formularios Trocar palavra-passe e Novo funcionario. Indicacao fixa "Use de 12 a 128 caracteres." e mensagem que muda entre "Use pelo menos 12 caracteres." e "Comprimento valido.". Regra do servidor inalterada.
- Falha encontrada pelo Dono no preview do PR #49 (captura de ecra): o erro antigo do servidor ficava visivel ao lado de "Comprimento valido." depois de a submissao limpar o formulario. Corrigida: o erro do servidor so aparece ate o utilizador voltar a editar e o aviso do campo limpa-se com o formulario.
- Teste no preview do PR #49 (commit d4ae8b7, Vercel concluido a 2026-12-22 17:12 UTC): o Dono testou e confirmou que funcionou. Confirmacao reportada, nao verificada de forma independente; formularios e cenarios exatos nao detalhados.
- PR #57: verificar, qualidade, sql e e2e com sucesso. Vercel: o deploy do commit 887a474 falhou por limite de deploys (retry in 24 hours); nao houve preview da branch nova e o teste nele nao foi feito. O Dono aceitou o teste anterior do PR #49 e aprovou o merge. Por fazer: testar Trocar palavra-passe e Novo funcionario em producao quando a Vercel voltar a publicar a main.
- Limitacao: o componente nao usa minLength/maxLength nativos; a validacao continua no servidor (avaliarSenha), tambem no campo Repetir.
- Nenhum funcionario real criado e nenhuma palavra-passe de producao alterada. Sem migracoes.

## Pendente para as fases seguintes
- Fase 2: camada central de acesso, limite de tentativas, Zod e CSRF, MFA TOTP do Dono, suspensao imediata com revogacao de sessoes, auditoria so de acrescentar. Exige migracoes e backup.
- Fase 3: senha temporaria com expiracao e auditoria; documento de recuperacao do Dono por codigos MFA.
- Fase 4: testes e evidencias.
