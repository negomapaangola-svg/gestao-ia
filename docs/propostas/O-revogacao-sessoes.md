# Proposta O - Revogacao de sessoes de funcionarios suspensos

Estado: proposta para revisao do Dono. Nada implementado. Sem migracoes, sem alteracoes ao Supabase Auth e sem sessoes revogadas.

Origem: decisao 7 do Dono (22/12), registada em docs/progresso/O-login-seguro.md.

## Resumo
Bloquear o acesso a loja no momento da suspensao, sem esperar que o token expire, e tratar o encerramento das sessoes no Supabase Auth como operacao separada. Se o Auth estiver indisponivel, o funcionario continua sem acesso a loja suspensa.

## Proposta
1. Suspensao na loja. So o Dono suspende, com motivo obrigatorio e registo de auditoria. A suspensao fica gravada antes de qualquer chamada ao Supabase Auth.
   - Antes de aprovar a implementacao, verificar se as politicas de acesso as tabelas, as funcoes SQL e as rotas do servidor consultam o estado actual do funcionario. Onde se usa papel_na_loja ou e_membro, o teste deve confirmar que a suspensao bloqueia leituras e escritas.
   - Esconder o menu ou redireccionar para o login nao substitui este controlo.
2. Revogacao no Auth. Quando o servidor dispoe legitimamente de um token valido do funcionario, auth.admin.signOut(jwt, 'global') encerra todas as sessoes da conta e impede a renovacao dos tokens.
   - Esse metodo recebe o JWT do funcionario, nao o seu UUID. O Dono pode suspender alguem que nao esta presente.
   - Nao guardar tokens de funcionarios nem alterar directamente as tabelas internas do Auth para contornar a limitacao.
   - Sem um mecanismo administrativo suportado e validado para esse caso, o estado e: acesso a loja bloqueado; sessoes Auth nao revogadas.
3. Tokens ja emitidos. Um JWT de acesso pode continuar valido ate a expiracao, mesmo depois de o Auth encerrar a sessao. O que impede o acesso imediato aos dados da loja e a verificacao do estado actual do funcionario em cada pedido protegido.
   - Para operacoes sensiveis que tambem devam rejeitar sessoes encerradas no Auth, validar que o session_id do token ainda existe em auth.sessions. Este controlo e adicional e nao substitui a autorizacao por loja.

## Alcance
- A suspensao normal afecta so a loja. O encerramento global fica para incidentes da conta, porque termina sessoes em todos os dispositivos e pode interromper acessos legitimos noutras lojas.
- A reactivacao exige novo login (recomendado): um token anterior a suspensao nao deve voltar a dar acesso a loja so porque o Dono reactivou o funcionario. A decidir pelo Dono.

## Criterios de aceitacao (em ambiente de teste)
- Um Caixa ou Armazem suspenso perde acesso a loja com um token emitido antes da suspensao, na aplicacao e em chamadas directas a API.
- Uma suspensao numa loja nao corta o acesso legitimo a outra, e uma falha no Auth nao desfaz a suspensao.
- Quando houver revogacao global, a renovacao da sessao falha; um token de acesso ainda nao expirado e recusado nas operacoes que verificam a sessao.
- A reactivacao nao restaura o acesso com a sessao antiga, se se adoptar a exigencia de novo login.

## Questoes para o Dono
- Aprova que a suspensao normal afecte so a loja?
- Aprova exigir novo login depois da reactivacao?
- Aprova que, sem mecanismo suportado para revogar sessoes sem o JWT, o estado aceite seja acesso a loja bloqueado com sessoes Auth nao revogadas?

## Fontes
- https://supabase.com/docs/guides/auth/sessions
- https://supabase.com/docs/guides/auth/managing-user-data
- https://github.com/orgs/supabase/discussions/55744
