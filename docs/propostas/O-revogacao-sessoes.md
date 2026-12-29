# Proposta O - Revogacao de sessoes de funcionarios suspensos

Estado: decisoes do Dono registadas (23/12). Nada implementado. Sem migracoes aplicadas, sem alteracoes ao Supabase Auth e sem sessoes revogadas. O rascunho SQL esta em docs/propostas/O-1104_acesso_proprio_activo.sql e so se aplica em producao com aprovacao explicita e separada do Dono.

Origem: decisao 7 do Dono (22/12), registada em docs/progresso/O-login-seguro.md.

## Decisoes do Dono (23/12)
1. A suspensao normal afecta so a loja: sim.
2. A reactivacao exige novo login: sim.
3. Sem mecanismo suportado para revogar sessoes sem o JWT do funcionario, aceita o estado acesso a loja bloqueado, sessoes Auth nao revogadas: sim.
4. Ficha e salario proprios: opcao 2. Um funcionario suspenso ou desligado deixa de ler a propria ficha e o proprio salario pelas tabelas; o ecra de bloqueio usa so dados_acesso_bloqueado().

## Resumo
Bloquear o acesso a loja no momento da suspensao, sem esperar que o token expire, e tratar o encerramento das sessoes no Supabase Auth como operacao separada. Se o Auth estiver indisponivel, o funcionario continua sem acesso a loja suspensa.

## Proposta
1. Suspensao na loja. So o Dono suspende, com motivo obrigatorio e registo de auditoria. A suspensao fica gravada antes de qualquer chamada ao Supabase Auth.
   - Esconder o menu ou redireccionar para o login nao substitui este controlo.
2. Revogacao no Auth. Quando o servidor dispoe legitimamente de um token valido do funcionario, auth.admin.signOut(jwt, 'global') encerra todas as sessoes da conta e impede a renovacao dos tokens.
   - Esse metodo recebe o JWT do funcionario, nao o seu UUID. O Dono pode suspender alguem que nao esta presente.
   - Nao guardar tokens de funcionarios nem alterar directamente as tabelas internas do Auth para contornar a limitacao.
   - Sem um mecanismo administrativo suportado e validado para esse caso, o estado aceite e: acesso a loja bloqueado; sessoes Auth nao revogadas.
3. Tokens ja emitidos. Um JWT de acesso pode continuar valido ate a expiracao. O que impede o acesso imediato aos dados da loja e a verificacao do estado actual do funcionario em cada pedido protegido.
   - Para operacoes sensiveis que tambem devam rejeitar sessoes encerradas no Auth, validar que o session_id do token ainda existe em auth.sessions. Este controlo e adicional e nao substitui a autorizacao por loja.

## Verificacao de leitura (23/12, so leitura, sem testes de acesso)
Lidas as migracoes 0001, 0100, 0200, 0201, 0300, 0400, 0600, 0800, 0801, 0803, 0804, 1000 a 1005 e 1103, mais a consulta a pg_policies em producao para funcionarios e funcionarios_salario.
- Resultado: as politicas, views e funcoes de lojas, membros, armazens, Mercadorias, Vendas, Caixa, Clientes, Fiados, Dashboard, Relatorios, vendas em espera, historico de fechos, Equipa e Turnos passam por e_membro ou papel_na_loja, que devolvem sem acesso a um funcionario suspenso. marcar_entrada e meu_turno exigem estado ativo na ficha.
- Brecha 1 (producao): funcionarios_select e funcionarios_salario_select deixam o funcionario ler a propria linha sem exigir estado ativo. Correccao: rascunho 1104.
- Brecha 2: a reactivacao nao exige novo login. alterar_estado_funcionario so muda estado, motivo e data, e o token anterior volta a funcionar. Falta um carimbo de sessao valida desde (campo novo) comparado com o iat do token. Fora do rascunho 1104; a desenhar.
- dados_acesso_bloqueado() devolve ao suspenso estado, motivo, data e contactos do Dono. A decidir: manter o motivo completo (ate 500 caracteres) ou mostrar mensagem geral.
- Por verificar: 0301, 0401, 0402, 0802, 0700, 0601, k_0900 a k_0903, 1101, 1102 e as rotas do servidor (leituras com credenciais de servico que contornem as politicas).

## Alcance
- A suspensao normal afecta so a loja. O encerramento global fica para incidentes da conta, porque termina sessoes em todos os dispositivos e pode interromper acessos legitimos noutras lojas.
- A reactivacao exige novo login (decidido): um token anterior a suspensao nao volta a dar acesso a loja so porque o Dono reactivou o funcionario.

## Criterios de aceitacao (em ambiente de teste)
- Um Caixa ou Armazem suspenso perde acesso a loja com um token emitido antes da suspensao, na aplicacao e em chamadas directas a API, incluindo a leitura da propria ficha e do proprio salario.
- O ecra de bloqueio continua a funcionar por dados_acesso_bloqueado().
- Uma suspensao numa loja nao corta o acesso legitimo a outra, e uma falha no Auth nao desfaz a suspensao.
- Quando houver revogacao global, a renovacao da sessao falha; um token de acesso ainda nao expirado e recusado nas operacoes que verificam a sessao.
- A reactivacao nao restaura o acesso com a sessao antiga.

## Fontes
- https://supabase.com/docs/guides/auth/sessions
- https://supabase.com/docs/guides/auth/managing-user-data
- https://github.com/orgs/supabase/discussions/55744
