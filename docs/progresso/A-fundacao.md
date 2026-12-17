# Sessao A - Fundacao (feat/fundacao)

## Estado geral
- Progresso: 95%
- Fase atual: Fase 1. T1 a T12 feitos. Falta so validar no browser o fluxo registo, entrar, criar loja e adicionar utilizadores, e o merge do PR #2.
- Preview: https://gestao-ia-git-feat-fundacao-negomapaangola-svg.vercel.app (protegido por SSO da Vercel)

## Checklist
- [x] T1 Documento de progresso (2026-12-17 00:02 WAT)
- [x] T2 Estrutura da aplicacao (2026-12-17 00:10 WAT)
- [x] T3 Design system em components/ui (2026-12-17 00:10 WAT)
- [x] T4 Migracoes Supabase 0001 aplicadas e guardadas; get_issues corrido (2026-12-17 00:40 WAT)
- [x] T5 Autenticacao: login, registo, sair, middleware (2026-12-17 00:25 WAT). Pagina /login confirmada no preview; fluxo completo por validar no browser
- [x] T6 Criar loja em 1 passo, /loja/nova (2026-12-17 00:25 WAT). Por validar no browser
- [x] T7 Definicoes: utilizadores e permissoes com Server Action e chave secreta so no servidor (2026-12-17 00:25 WAT). Por validar no browser
- [x] T8 Navegacao inferior por papel (2026-12-17 00:25 WAT)
- [x] T9 Variaveis de ambiente na Vercel (2026-12-17 00:01 WAT)
- [x] T10 Deploy e verificacao: preview e6df5e1 READY, /login 200, /manifest.webmanifest 200 (2026-12-17 09:42 WAT)
- [x] T11 Testes de isolamento e dos 3 papeis: 37 verificacoes aprovadas (2026-12-17 00:38 WAT)
- [x] T12 Pull request aberto, sem merge: https://github.com/negomapaangola-svg/gestao-ia/pull/2 (2026-12-17 00:44 WAT)

## Registo (mais recente primeiro)
- 2026-12-17 09:43 WAT - Este commit marca o T10 como concluido.
- 2026-12-17 09:42 WAT - Preview dpl_CShrPqrvUdh9LzvC8BqR6ghtt4us (commit e6df5e1) READY. GET /login 200 com formulario Entrar; GET /manifest.webmanifest 200. O 500 do middleware desapareceu.
- 2026-12-17 09:41 WAT - create_deployment aceite pela API (o limite diario ja tinha passado).
- 2026-12-17 00:55 WAT - Commit e6df5e1: estado do T10. Push ao Git nao criou deployment.
- 2026-12-17 00:50 WAT - Vercel (gestao-ia): update_project framework null -> nextjs e nodeVersion 26.x -> 22.x.
- 2026-12-17 00:47 WAT - Preview dpl_EFxUfkFGFRsqgjnfpUBCg9kzBZhC (commit ddaf11d) READY mas /login dava 500 MIDDLEWARE_INVOCATION_FAILED e manifest 404. Causa: framework=null no projeto.
- 2026-12-17 00:44 WAT - PR #2 aberto de feat/fundacao para main, sem merge.
- 2026-12-17 00:42 WAT - Commit ddaf11d: documento de progresso com resultado do T11.
- 2026-12-17 00:40 WAT - get_issues (seguranca) corrido: so avisos 0029.
- 2026-12-17 00:38 WAT - Teste SQL em transacao revertida. 37 verificacoes aprovadas. Tabelas com 0 linhas depois.
- 2026-12-17 00:35 WAT - Correcao do build: tipo explicito de setAll em lib/supabase/server.ts e lib/supabase/middleware.ts. Commit a6cc183.
- 2026-12-17 00:31 WAT - create_deployment recusado pela Vercel (402 api-deployments-free-per-day).
- 2026-12-17 00:25 WAT - Autenticacao, criar loja, utilizadores e navegacao por papel. Commit fbfbde8.
- 2026-12-17 00:10 WAT - Estrutura Next.js e design system. Commit 4e9ad2c.
- 2026-12-17 00:02 WAT - Documento de progresso e migracao 0001 guardada. Commit b65c773.
- 2026-12-17 00:01 WAT - Vercel (gestao-ia): criadas NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY (Production, Preview, Development).
- 2026-12-17 00:00 WAT - Vercel (gestao-ia): criada SUPABASE_SECRET_KEY (sensivel em Production e Preview; encriptada em Development).
- 2026-12-16 23:55 WAT - Supabase: aplicada migracao 0001_fundacao.

## Resultado dos testes (T11)
- Isolamento: o dono 1 nao ve, nao altera e nao apaga lojas, membros nem armazens da loja 2; nao entra como membro nela; nao cria loja em nome de outro utilizador.
- Dono: adiciona caixa e armazem e renomeia a loja; nao insere outro dono, nao remove nem rebaixa o proprio vinculo.
- Caixa: ve so a sua loja; nao adiciona nem remove membros, nao se promove, nao renomeia nem apaga a loja, nao mexe em armazens.
- Armazem: ve so a sua loja e os 2 armazens; nao adiciona nem remove membros, nao renomeia a loja.
- Anon: nao le lojas e nao executa e_membro.
- Limite do teste: o RLS cobre linhas, nao campos. A regra caixa nao ve lucro depende das tabelas de B e C.

## get_issues (seguranca)
- 4 avisos 0029, todos de funcoes security definer executaveis por authenticated.
- e_membro e papel_na_loja (Sessao A): intencionais. O contrato exige e_membro() nas politicas RLS e as duas funcoes so leem o proprio utilizador via auth.uid(). Execute revogado a anon e public.
- listar_mercadorias_gestao e registar_entrada_stock: pertencem a Sessao B, nao foram alteradas por A.
- Nenhum erro critico.

## Decisoes
- Contrato lido e nao alterado.
- SUPABASE_SECRET_KEY em Development e encrypted, porque a Vercel nao permite sensitive nesse ambiente.
- Membros: o dono so insere caixa ou armazem; o dono original e criado pelo trigger e nao pode ser removido.
- Paleta fechada no Tailwind: bege, carvao, verde, vermelho, cinza (mais branco).
- Dinheiro formatado como 8.250 Kz.
- Service worker minimo, sem cache.
- Registo cria a conta pelo servidor com email ja confirmado (sem email de verificacao), para o dono entrar logo. Risco: qualquer pessoa pode criar conta; so ve a propria loja vazia. Rever com SMTP e confirmacao na Fase 2.
- Utilizadores criados pelo dono: palavra-passe provisoria definida pelo dono, conta com email confirmado. Ao remover o ultimo vinculo a uma loja, a conta e apagada.
- A navegacao inferior esta no layout raiz. Cada pagina deve chamar exigirContexto([papeis]) de @/lib/sessao.
- Paginas de /vendas, /mercadorias e /clientes pertencem a B e C; nao foram criadas. /caixa foi criada vazia por ser modulo futuro.
- Definicoes do projeto Vercel alteradas (fora das tarefas, necessario): framework nextjs e Node 22.x.

## Bloqueios e riscos
- Fluxo registo, entrar, criar loja e utilizadores ainda nao testado no browser (cria dados reais no Supabase).
- Nao fazer merge do PR #2 antes desse teste.
- Deployments por push ao Git nao foram criados automaticamente; usar create_deployment pela API (limite diario de 100) ou Redeploy no painel.
- A chave secreta do Supabase foi partilhada no chat. Recomenda-se rodar a chave quando a Sessao A terminar.
- Sem package-lock.json; a Vercel instala a partir do package.json.

## Notas para as sessoes B e C
- Tabelas: public.lojas, public.membros, public.armazens (Loja = Armazem 1, Casa = Armazem 2).
- Funcoes: public.e_membro(p_loja uuid) boolean; public.papel_na_loja(p_loja uuid) text.
- Nas politicas RLS use public.e_membro(loja_id) e public.papel_na_loja(loja_id), com (select auth.uid()). Revoguem execute de anon.
- Componentes (@/components/ui): Button (fixo), BotaoSubmit, Card, Input (rotulo), Valor, BarraProgresso, Badge (alerta), BarraNavegacao, BotaoNovaVenda.
- Sessao: exigirContexto(papeis?) em @/lib/sessao devolve userId, email, lojaId, lojaNome, papel e redireciona se nao houver sessao, loja ou permissao.
- Utilitarios: formatarKz (@/lib/format), createClient (@/lib/supabase/server e client), modulos e permissoes (@/lib/modulos).
- O codigo so esta na feat/fundacao ate o PR #2 ter merge; B e C devem partir dessa branch.

## Proximo passo
- Testar no browser: registo, entrar, criar loja, adicionar caixa e armazem. Depois fazer merge do PR #2.
