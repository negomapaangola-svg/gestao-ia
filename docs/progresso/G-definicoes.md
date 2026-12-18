# Sessao G - Definicoes, seguranca e backup

## Estado geral
- Estado: ENCERRADA PARCIALMENTE por decisao do dono do projeto (2026-12-18 10:01 WAT). Nao cumpre a regra de conclusao original.
- Entregue e em producao: Definicoes da Loja (nome da loja, Kz fixo, nomes dos armazens, dias de produto parado e de validade proxima) e alertas a usar os parametros da loja.
- PR #8 integrado na main por squash (commit aea8f7e) em 2026-12-18 09:48 WAT.
- Deployment de producao dpl_FLaSnwFifkgexqjVjJC1xugQqSkr (commit aea8f7e): READY (2026-12-18 09:5x WAT). Enderecos: gestao-ia-seven.vercel.app e gestao-ia-negomapaangola-svg.vercel.app.
- Ambiente: producao Supabase Gestao IA (ilvwgmttdcrbhgepfpfi). Nao existe ambiente de teste nem de restauro.

## Entregue
- [x] Migracao 0700_definicoes_loja aplicada em producao (versao 20261217215910), sem teste previo isolado, a pedido do dono.
- [x] Ecra /definicoes/loja, Server Action e alertas com parametros da loja (commit c64a8d5).
- [x] Verificacao em producao, so leitura (2026-12-17 23:14 WAT): 1 loja, 1 linha em definicoes_loja, 0 lojas sem definicoes, RLS ativo, so politica SELECT para authenticated, triggers armazens_so_nome e lojas_definicoes_inicial presentes, funcoes da 0700 sem execute para anon.
- [x] Preview dpl_44G7sMRctn8fZBqrqkjcfnHNYmaP (commit 8e151ec) READY. Testes manuais feitos pelo dono no preview; resultado por caso nao registado.
- [x] get_issues (seguranca): sem erros criticos; avisos 0029 esperados nas funcoes SECURITY DEFINER; protecao contra palavras-passe comprometidas desativada.

## NAO entregue (fora do encerramento)
- Rotacao e revogacao da chave SUPABASE_SECRET_KEY: recusada pelo dono. Risco aceite: a chave foi partilhada no chat na Sessao A.
- SMTP proprio e confirmacao de e-mail obrigatoria: fora do ambito por decisao do dono. Mantem-se o e-mail integrado do Supabase (so membros da equipa, 2 e-mails por hora). O registo continua a criar contas ja confirmadas.
- Backup automatico, documentacao do backup e restauro testado em ambiente isolado.
- package-lock.json e validacao com npm ci.
- Execucao do teste SQL supabase/tests/0700_definicoes_loja.test.sql (papeis e isolamento).
- Tipos, testes automaticos e regressao do fluxo principal (entrada de mercadoria, fiado, pagamento parcial, fecho do caixa, Dashboard).
- Teste do ecra /definicoes/loja em producao.

## Riscos em aberto
- Chave exposta nao rodada.
- Registo sem confirmacao de e-mail.
- Protecao de palavras-passe comprometidas desativada.
- Sem backup com restauro testado: nao introduzir dados reais de lojas sem esse restauro.
- A 0700 em producao e o ecra Loja nunca foram cobertos por teste automatico.

## Reversao
- Codigo: request_rollback para o deployment de producao anterior, ou reverter o commit aea8f7e.
- Base de dados: ver o comentario no fim de supabase/migrations/0700_definicoes_loja.sql.

## Retoma
Os itens nao entregues ficam em aberto e podem ser retomados numa sessao futura. As Sessoes H e I nao fazem parte desta entrega.
