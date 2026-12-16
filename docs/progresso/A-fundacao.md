# Sessao A - Fundacao (feat/fundacao)

## Estado geral
- Progresso: 85%
- Fase atual: Fase 1. T11 concluido. T10 bloqueado pelo limite diario de deployments da Vercel. Falta: T10 (deploy READY e login) e T12 (PR).

## Checklist
- [x] T1 Documento de progresso (2026-12-17 00:02 WAT)
- [x] T2 Estrutura da aplicacao (2026-12-17 00:10 WAT)
- [x] T3 Design system em components/ui (2026-12-17 00:10 WAT)
- [x] T4 Migracoes Supabase 0001 aplicadas e guardadas; get_issues corrido (2026-12-17 00:40 WAT)
- [x] T5 Autenticacao: login, registo, sair, middleware (2026-12-17 00:25 WAT). A validar no deploy
- [x] T6 Criar loja em 1 passo, /loja/nova (2026-12-17 00:25 WAT). A validar no deploy
- [x] T7 Definicoes: utilizadores e permissoes com Server Action e chave secreta so no servidor (2026-12-17 00:25 WAT). A validar no deploy
- [x] T8 Navegacao inferior por papel (2026-12-17 00:25 WAT)
- [x] T9 Variaveis de ambiente na Vercel (2026-12-17 00:01 WAT)
- [ ] T10 Deploy e verificacao. BLOQUEADO: ver Bloqueios
- [x] T11 Testes de isolamento e dos 3 papeis: 37 verificacoes aprovadas (2026-12-17 00:38 WAT)
- [ ] T12 Pull request

## Registo (mais recente primeiro)
- 2026-12-17 00:40 WAT - get_issues (seguranca) corrido: so avisos 0029 (funcoes security definer executaveis por authenticated). Documento atualizado.
- 2026-12-17 00:38 WAT - Teste SQL em transacao revertida (4 utilizadores, 2 lojas, SET ROLE authenticated e anon). 37 verificacoes aprovadas. Tabelas confirmadas com 0 linhas depois.
- 2026-12-17 00:31 WAT - Tentativa de create_deployment recusada pela Vercel (402 api-deployments-free-per-day, limite de 100 por dia, retry em 1 dia).
- 2026-12-17 00:35 WAT - Correcao do build: tipo explicito do parametro setAll em lib/supabase/server.ts e lib/supabase/middleware.ts (erro TS7006 no deployment dpl_GbpM1ud5Xkg2UVdkdwaiVSPrp7RB). Commit a6cc183.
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
- A navegacao inferior esta no layout raiz, para as sessoes B e C a terem sem trabalho extra. Cada pagina deve chamar exigirContexto([papeis]) de @/lib/sessao.
- Paginas de /vendas, /mercadorias e /clientes pertencem a B e C; nao foram criadas. /caixa foi criada vazia por ser modulo futuro.

## Bloqueios e riscos
- BLOQUEIO T10: a Vercel recusa novos deployments (402, limite gratuito de 100 por dia). Os pushes depois de 4e9ad2c nao geraram deployments. O codigo de T5 a T8 nunca foi compilado e o login nao foi testado no browser. Desbloqueia ao fim de cerca de 24 horas ou com plano pago na equipa negomapaangola-svg (decisao do utilizador).
- A chave secreta do Supabase foi partilhada no chat. Recomenda-se rodar a chave quando a Sessao A terminar.
- Sem package-lock.json; a Vercel instala a partir do package.json.

## Notas para as sessoes B e C
- Tabelas: public.lojas, public.membros, public.armazens (Loja = Armazem 1, Casa = Armazem 2).
- Funcoes: public.e_membro(p_loja uuid) boolean; public.papel_na_loja(p_loja uuid) text.
- Nas politicas RLS use public.e_membro(loja_id) e public.papel_na_loja(loja_id), com (select auth.uid()). Revoguem execute de anon.
- Componentes (@/components/ui): Button (fixo), BotaoSubmit, Card, Input (rotulo), Valor, BarraProgresso, Badge (alerta), BarraNavegacao, BotaoNovaVenda.
- Sessao: exigirContexto(papeis?) em @/lib/sessao devolve userId, email, lojaId, lojaNome, papel e redireciona se nao houver sessao, loja ou permissao.
- Utilitarios: formatarKz (@/lib/format), createClient (@/lib/supabase/server e client), modulos e permissoes (@/lib/modulos).

## Proximo passo
- T12: abrir o PR de feat/fundacao para main, sem merge.
- T10: quando a Vercel permitir, criar o deployment, confirmar READY, corrigir erros de build e testar o login.
