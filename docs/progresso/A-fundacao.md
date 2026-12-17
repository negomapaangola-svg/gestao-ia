# Sessao A - Fundacao

## Estado geral
- Progresso: 100%
- Fase atual: Fase 1. Sessao A concluida. PR #2 com merge na main (commit 182cbdb) em 2026-12-17 09:50 WAT.
- O fluxo registo, entrar, criar loja e utilizadores foi testado no browser pelo dono do projeto.

## Checklist
- [x] T1 Documento de progresso (2026-12-17 00:02 WAT)
- [x] T2 Estrutura da aplicacao (2026-12-17 00:10 WAT)
- [x] T3 Design system em components/ui (2026-12-17 00:10 WAT)
- [x] T4 Migracoes Supabase 0001 aplicadas e guardadas; get_issues corrido (2026-12-17 00:40 WAT)
- [x] T5 Autenticacao: login, registo, sair, middleware (2026-12-17 09:50 WAT, testado no browser)
- [x] T6 Criar loja em 1 passo, /loja/nova (2026-12-17 09:50 WAT, testado no browser)
- [x] T7 Definicoes: utilizadores e permissoes com Server Action e chave secreta so no servidor (2026-12-17 09:50 WAT, testado no browser)
- [x] T8 Navegacao inferior por papel (2026-12-17 00:25 WAT)
- [x] T9 Variaveis de ambiente na Vercel (2026-12-17 00:01 WAT)
- [x] T10 Deploy e verificacao: preview e6df5e1 READY, /login 200, /manifest.webmanifest 200 (2026-12-17 09:42 WAT)
- [x] T11 Testes de isolamento e dos 3 papeis: 37 verificacoes aprovadas (2026-12-17 00:38 WAT)
- [x] T12 Pull request #2 com merge na main (2026-12-17 09:50 WAT): https://github.com/negomapaangola-svg/gestao-ia/pull/2

## Registo (mais recente primeiro)
- 2026-12-17 09:52 WAT - Este commit marca a Sessao A a 100%.
- 2026-12-17 09:50 WAT - PR #2 com merge na main (merge commit 182cbdb, head 97700a8).
- 2026-12-17 09:49 WAT - Teste no browser feito pelo dono do projeto.
- 2026-12-17 09:44 WAT - Commit 97700a8: T10 concluido, 95%.
- 2026-12-17 09:42 WAT - Preview dpl_CShrPqrvUdh9LzvC8BqR6ghtt4us (commit e6df5e1) READY. GET /login 200; GET /manifest.webmanifest 200.
- 2026-12-17 09:41 WAT - create_deployment aceite pela API.
- 2026-12-17 00:50 WAT - Vercel (gestao-ia): update_project framework null -> nextjs e nodeVersion 26.x -> 22.x. Corrigiu o 500 MIDDLEWARE_INVOCATION_FAILED do preview ddaf11d.
- 2026-12-17 00:44 WAT - PR #2 aberto de feat/fundacao para main.
- 2026-12-17 00:40 WAT - get_issues (seguranca) corrido: so avisos 0029.
- 2026-12-17 00:38 WAT - Teste SQL em transacao revertida. 37 verificacoes aprovadas.
- 2026-12-17 00:35 WAT - Correcao do build: tipo explicito de setAll. Commit a6cc183.
- 2026-12-17 00:25 WAT - Autenticacao, criar loja, utilizadores e navegacao por papel. Commit fbfbde8.
- 2026-12-17 00:10 WAT - Estrutura Next.js e design system. Commit 4e9ad2c.
- 2026-12-17 00:02 WAT - Documento de progresso e migracao 0001 guardada. Commit b65c773.
- 2026-12-17 00:01 WAT - Vercel (gestao-ia): criadas NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY.
- 2026-12-17 00:00 WAT - Vercel (gestao-ia): criada SUPABASE_SECRET_KEY.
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
- e_membro e papel_na_loja (Sessao A): intencionais. Execute revogado a anon e public.
- listar_mercadorias_gestao e registar_entrada_stock: pertencem a Sessao B, nao foram alteradas por A.
- Nenhum erro critico.

## Decisoes
- Contrato lido e nao alterado.
- SUPABASE_SECRET_KEY em Development e encrypted, porque a Vercel nao permite sensitive nesse ambiente.
- Membros: o dono so insere caixa ou armazem; o dono original e criado pelo trigger e nao pode ser removido.
- Paleta fechada no Tailwind: bege, carvao, verde, vermelho, cinza (mais branco).
- Dinheiro formatado como 8.250 Kz.
- Service worker minimo, sem cache.
- Registo cria a conta pelo servidor com email ja confirmado. Risco: qualquer pessoa pode criar conta; so ve a propria loja vazia. Rever com SMTP e confirmacao na Fase 2.
- Utilizadores criados pelo dono: palavra-passe provisoria definida pelo dono. Ao remover o ultimo vinculo a uma loja, a conta e apagada.
- A navegacao inferior esta no layout raiz. Cada pagina deve chamar exigirContexto([papeis]) de @/lib/sessao.
- Paginas de /vendas, /mercadorias e /clientes pertencem a B e C; nao foram criadas. /caixa foi criada vazia.
- Definicoes do projeto Vercel alteradas (necessario): framework nextjs e Node 22.x.

## Riscos em aberto
- A chave secreta do Supabase foi partilhada no chat. Recomenda-se rodar a chave.
- Deployments por push ao Git nao foram criados automaticamente; usar create_deployment pela API (limite diario de 100) ou Redeploy no painel. Producao da main por confirmar.
- Sem package-lock.json; a Vercel instala a partir do package.json.

## Notas para as sessoes B e C
- Partir da main, que ja inclui a fundacao.
- Tabelas: public.lojas, public.membros, public.armazens (Loja = Armazem 1, Casa = Armazem 2).
- Funcoes: public.e_membro(p_loja uuid) boolean; public.papel_na_loja(p_loja uuid) text.
- Nas politicas RLS use public.e_membro(loja_id) e public.papel_na_loja(loja_id), com (select auth.uid()). Revoguem execute de anon.
- Componentes (@/components/ui): Button (fixo), BotaoSubmit, Card, Input (rotulo), Valor, BarraProgresso, Badge (alerta), BarraNavegacao, BotaoNovaVenda.
- Sessao: exigirContexto(papeis?) em @/lib/sessao devolve userId, email, lojaId, lojaNome, papel e redireciona se nao houver sessao, loja ou permissao.
- Utilitarios: formatarKz (@/lib/format), createClient (@/lib/supabase/server e client), modulos e permissoes (@/lib/modulos).
