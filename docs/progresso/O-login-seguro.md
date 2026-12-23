# Sessao O - Login seguro e recuperacao de senha

## Estado (2026-12-23, 09:30 WAT)
Fase 1 integrada (PR #33 e PR #36). Fase 2 de seguranca em curso: migracao 1100 aplicada em producao e integrada na main pelo PR #42; migracao 1101 integrada pelo PR #50 e aplicada em producao; migracao 1102 integrada pelo PR #58 e aplicada em producao; migracao 1103 integrada pelo PR #65 (commit c92b2a7) e aplicada em producao a 2026-12-23. Corpos das funcoes SECURITY DEFINER lidos na totalidade; decisoes de privacidade tomadas pelo Dono e aplicadas. Falta a proposta de revogacao de sessoes (ponto 7), ainda sem implementacao.

## Decisoes do Dono
- Entrada so com email e senha. Servicos gratuitos: Supabase Auth, GitHub Actions, Vercel.
- 21/12: Resend dispensado. Sem dominio proprio (so gestao-ia-seven.vercel.app) nao ha envio gratuito a destinatarios externos. Recuperacao so por senha temporaria gerada pelo Dono, sem email e sem SMTP.
- 21/12: credencial exposta NAO rodada, por decisao do Dono. Risco aceite.
- 21/12: sem computador; backup por CLI nao e possivel. Antes de qualquer migracao (Fase 2 em diante) tem de existir alternativa.
- Pendente: paleta do pedido (#F5F0E8...) vs paleta do contrato (#F8FAFC, #0B3F43, #0F766E, #B4534B, #E2E8E6). Usa-se a do contrato ate haver aprovacao de alteracao.
- 22/12 (privacidade e integridade): (1) equipa_contactos: contactos continuam visiveis a Dono, Caixa e Armazem. (2) historico_fechos: o Caixa ve o nome, sem email; o email so para o Dono. (3) lista_compras: o Armazem mantem acesso a preco_custo. (4) alterar_estado_funcionario de 3 argumentos: remover. (5) salario_base: sem teto de negocio; mantem-se a regra de nao negativo. (6) salario e loja: chave estrangeira composta (funcionario_id, loja_id). (7) sessoes de funcionarios suspensos: preparar proposta sobre revogacao no Supabase Auth e efeito nos tokens ja emitidos antes de implementar.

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

## Fase 2 - Migracao 1102_registar_funcionario_conta_nova (2026-12-22)
Problema: registar_funcionario aceitava o user_id de uma conta que ja pertence a outra loja. O trigger membros_apos criava a ficha na loja do Dono e a funcao marcava trocar_palavra_passe e guardava o hash provisorio dessa conta; concluir_troca_palavra_passe le a marca em todas as lojas do utilizador. Um Dono que conhecesse o UUID podia forcar a troca de palavra-passe numa conta alheia e substituir o hash provisorio dela. Nao ha fuga de dados nem elevacao de privilegios do Dono; a conta alheia ganhava tambem acesso (Caixa ou Armazem) a loja do Dono. Nao foi verificado como a interface trata a marca trocar_palavra_passe nem como a aplicacao cria as contas dos funcionarios.

Correccao:
- registar_funcionario(uuid, uuid, text, text, text, text, date, numeric, text, boolean) recusa (22023, 'Conta ja associada a uma loja') qualquer p_user que ja exista em membros ou funcionarios.
- Assinatura, SECURITY DEFINER, search_path vazio, permissoes e restante corpo inalterados. O caminho sem conta (tem_acesso false) nao muda.
- Uma conta acabada de criar nao tem linhas em membros nem em funcionarios e nao ha triggers em auth.users, por isso o fluxo normal passa.
- Teste: supabase/tests/1102_registar_funcionario_conta_nova.test.sql (T1 a T9): conta nova aceite; conta de outra loja, o proprio Dono, conta repetida e papel invalido recusados (22023); funcionario sem conta continua a funcionar; conta alheia fica sem membro, sem troca forcada e sem hash; Caixa recusado (42501).

Evidencias:
- GitHub: PR #58, commit a02dbe4; cinco checks verdes (sql, e2e, qualidade, verificar, Vercel Preview Comments). Merge em squash na main, commit 6228684.
- Verificacao do teste 1102 (2026-12-23): o job sql corre todas as migracoes e todos os ficheiros de supabase/tests/ e esteve verde; por isso o teste 1102 considera-se executado. Os registos detalhados do job nao foram abertos, logo a execucao do ficheiro nao foi confirmada linha a linha.
- Supabase: migracao 1102_registar_funcionario_conta_nova aplicada em producao a 2026-12-22 (projecto Gestao IA), com aprovacao explicita do Dono. Verificacao no catalogo: uma unica registar_funcionario com a assinatura acima, SECURITY DEFINER, search_path vazio, executavel por authenticated e nao por anon, e corpo com a verificacao nova.
- Nao feito: chamada real da funcao em producao nem teste em transaccao anulada. O comportamento foi coberto so pelo teste SQL do CI.
- Vercel: sem alteracao de interface nesta migracao.

## Fase 2 - Migracao 1103_privacidade_integridade (2026-12-23)
Decisoes do Dono de 22/12 (pontos 2, 4 e 6; os pontos 1, 3 e 5 nao exigem alteracao).

Correccao:
- historico_fechos(uuid, integer, integer): o Dono continua a ver o email de quem fechou ou reabriu; o Caixa passa a ver o nome (funcionarios.nome). Assinatura e colunas inalteradas; fechado_por_email e reaberto_por_email passam a conter o nome para o Caixa, por isso a interface nao muda. Armazem e outra loja continuam recusados (42501). Para quem nunca foi renomeado, o nome e a parte do email antes do @.
- Removida alterar_estado_funcionario(uuid, uuid, text) (3 argumentos): sem execute para authenticated e anon e sem funcoes que a chamem. A versao com motivo (4 argumentos) fica.
- funcionarios ganha UNIQUE (id, loja_id) e funcionarios_salario ganha a chave estrangeira composta (funcionario_id, loja_id) para funcionarios(id, loja_id). Antes da migracao havia 0 linhas incoerentes.
- Teste: supabase/tests/1103_privacidade_integridade.test.sql (T1 a T6): Dono ve emails; Caixa ve nomes e nenhum email; Armazem e outra loja recusados (42501); funcao antiga removida e a nova mantida; salario noutra loja recusado (23503); registar_funcionario continua a funcionar.

Evidencias:
- GitHub: PR #65, branch fix/o-privacidade-1103, commit fa6a67e; cinco checks verdes (sql, e2e, qualidade, verificar, Vercel Preview Comments). Merge em squash na main, commit c92b2a7.
- Supabase: migracao 1103_privacidade_integridade aplicada em producao a 2026-12-23 (projecto Gestao IA), com aprovacao explicita do Dono; a ferramenta confirmou sucesso.
- Validacao em producao: o Dono comunicou a 2026-12-23 que a validacao esta feita (historico de fechos sem emails para o Caixa). Confirmacao reportada pelo Dono; capturas e detalhes dos cenarios nao anexados.
- Vercel: sem alteracao de interface nesta migracao.

## Revisao SECURITY DEFINER (corpos lidos)
- Inventario mais recente (22/12, depois da 1101): 64 funcoes SECURITY DEFINER em public, 49 executaveis por authenticated, 15 sem execute para esse papel, nenhuma por anon. O inventario anterior do mesmo dia indicava 57, 43 e 14; o de 21/12 indicava 42.
- Diferenca de inventario explicada (2026-12-23): atribuida a migracao 1005_equipa_turnos (Sessao N), que acrescentou sete funcoes novas. Nao foi causada pelas migracoes 1100 a 1102. A 1103 removeu uma funcao sem execute; o inventario nao foi recontado depois dela.
- Leitura: os corpos das 49 funcoes executaveis por authenticated e das 15 sem execute foram lidos. Nao se identificou falha de permissao nem fuga de dados entre lojas, excepto o ponto de registar_funcionario corrigido na 1102. Nenhuma funcao de negocio foi executada e nenhum dado ou permissao foi alterado durante a revisao.
- As 15 sem execute (antes da 1103): triggers (bloquear_apagar_cliente_com_divida, bloquear_dia_fechado, funcionarios_guarda, membros_guarda, membros_apos, lojas_apos_inserir, lojas_definicoes_inicial, funcionarios_auditar, funcionarios_auditar_registo, funcionarios_salario_auditar), quatro f_ler_* (filtram sempre por p_loja) e a versao antiga de tres argumentos de alterar_estado_funcionario, removida na 1103.
- Trigger membros_guarda: impede apagar membros, mudar loja ou conta, ter dois Donos e mudar o papel do Dono.
- Unidades pcs: o trigger validar_quantidade_unidade esta ligado a entradas_stock e stock_armazem e recusa quantidades nao inteiras em pcs (23514); cobre registar_entrada_stock e transferir_stock. A mensagem de erro e a do trigger.
- registar_entrada_stock nao valida quantidade no corpo, mas entradas_stock tem CHECK (quantidade > 0), custo >= 0 e preco_venda >= 0; sem correccao SQL necessaria.
- funcionarios_salario.salario_base tem CHECK (salario_base >= 0), RLS activo, escrita directa vedada a authenticated e auditoria por trigger. Sem teto por decisao do Dono. A coerencia entre salario e loja passou a ser garantida pela chave estrangeira composta da 1103.
- Privacidade, decisao do Dono: Caixa e Armazem continuam a ver contactos em equipa_contactos; Caixa ve o nome (nao o email) em historico_fechos desde a 1103; Armazem mantem preco_custo em lista_compras.
- Suspender um funcionario corta o acesso aos dados via papel_na_loja; a revogacao imediata da sessao no Supabase Auth continua pendente. Falta a proposta (ponto 7): como revogar sessoes e o que acontece aos tokens ja emitidos. Nada implementado.

## Feedback de palavra-passe (2026-12-22)
- PR #49 (feat/o-feedback-senha) fechado sem merge por conflito com a main neste ficheiro. Substituido pelo PR #57 (branch feat/o-feedback-senha-2, criada a partir da main 5e16710), integrado em squash na main (commit f3d9417) a 2026-12-22, com aprovacao explicita do Dono. O codigo e o mesmo do commit d4ae8b7 do PR #49.
- Componente InputPalavraPasse nos formularios Trocar palavra-passe e Novo funcionario. Indicacao fixa "Use de 12 a 128 caracteres." e mensagem que muda entre "Use pelo menos 12 caracteres." e "Comprimento valido.". Regra do servidor inalterada.
- Falha encontrada pelo Dono no preview do PR #49 (captura de ecra): o erro antigo do servidor ficava visivel ao lado de "Comprimento valido." depois de a submissao limpar o formulario. Corrigida: o erro do servidor so aparece ate o utilizador voltar a editar e o aviso do campo limpa-se com o formulario.
- Teste no preview do PR #49 (commit d4ae8b7, Vercel concluido a 2026-12-22 17:12 UTC): o Dono testou e confirmou que funcionou. Confirmacao reportada, nao verificada de forma independente; formularios e cenarios exatos nao detalhados.
- PR #57: verificar, qualidade, sql e e2e com sucesso. Vercel: o deploy do commit 887a474 falhou por limite de deploys (retry in 24 hours); nao houve preview da branch nova e o teste nele nao foi feito. O Dono aceitou o teste anterior do PR #49 e aprovou o merge. Por fazer: testar Trocar palavra-passe e Novo funcionario em producao quando a Vercel voltar a publicar a main.
- Limitacao: o componente nao usa minLength/maxLength nativos; a validacao continua no servidor (avaliarSenha), tambem no campo Repetir.
- Nenhum funcionario real criado e nenhuma palavra-passe de producao alterada. Sem migracoes.

## Pendente para as fases seguintes
- Proposta de revogacao de sessoes de funcionarios suspensos (ponto 7), antes de qualquer implementacao.
- Fase 2: camada central de acesso, limite de tentativas, Zod e CSRF, MFA TOTP do Dono, suspensao imediata com revogacao de sessoes, auditoria so de acrescentar. Exige migracoes e backup.
- Fase 3: senha temporaria com expiracao e auditoria; documento de recuperacao do Dono por codigos MFA.
- Fase 4: testes e evidencias.
