# Sessao A - Fundacao (feat/fundacao)

## Estado geral
- Progresso: 75%
- Fase atual: Fase 1. Codigo de T1 a T9 escrito. A seguir: deploy e verificacao (T10), testes (T11) e PR (T12).

## Checklist
- [x] T1 Documento de progresso (2026-12-17 00:02 WAT)
- [x] T2 Estrutura da aplicacao (2026-12-17 00:10 WAT)
- [x] T3 Design system em components/ui (2026-12-17 00:10 WAT)
- [x] T4 Migracoes Supabase 0001 aplicadas e guardadas (2026-12-16 23:55 WAT). Falta get_issues final
- [x] T5 Autenticacao: login, registo, sair, middleware (2026-12-17 00:25 WAT). Codigo escrito, a validar no deploy
- [x] T6 Criar loja em 1 passo, /loja/nova (2026-12-17 00:25 WAT). Codigo escrito, a validar no deploy
- [x] T7 Definicoes: utilizadores e permissoes com Server Action e chave secreta so no servidor (2026-12-17 00:25 WAT). Codigo escrito, a validar no deploy
- [x] T8 Navegacao inferior por papel (2026-12-17 00:25 WAT)
- [x] T9 Variaveis de ambiente na Vercel (2026-12-17 00:01 WAT)
- [ ] T10 Deploy e verificacao
- [ ] T11 Testes
- [ ] T12 Pull request

## Registo (mais recente primeiro)
- 2026-12-17 00:25 WAT - Autenticacao, criar loja, utilizadores e navegacao por papel. Ficheiros: middleware.ts, lib/sessao.ts, lib/supabase/admin.ts, lib/supabase/middleware.ts, app/(auth)/, app/loja/nova/, app/definicoes/, app/caixa/, app/layout.tsx, components/ui/botao-submit.tsx. Commit: ver historico da branch.
- 2026-12-17 00:10 WAT - Estrutura Next.js e design system. Commit 4e9ad2c.
- 2026-12-17 00:02 WAT - Documento de progresso e migracao 0001 guardada. Commit b65c773.
- 2026-12-17 00:01 WAT - Vercel (gestao-ia): criadas NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY (Production, Preview, Development).
- 2026-12-17 00:00 WAT - Vercel (gestao-ia): criada SUPABASE_SECRET_KEY (sensivel em Production e Preview; encriptada em Development).
- 2026-12-16 23:55 WAT - Supabase: aplicada migracao 0001_fundacao.

## Decisoes
- Contrato lido e nao alterado.
- SUPABASE_SECRET_KEY em Development e encrypted, porque a Vercel nao permite sensitive nesse ambiente.
- e_membro e papel_na_loja executaveis por authenticated (exigido pelo contrato e pelo RLS). O advisor 0029 avisa disto; e intencional.
- Membros: o dono so insere caixa ou armazem; o dono original e criado pelo trigger e nao pode ser removido.
- Paleta fechada no Tailwind: bege, carvao, verde, vermelho, cinza (mais branco).
- Dinheiro formatado como 8.250 Kz.
- Service worker minimo, sem cache.
- Registo cria a conta pelo servidor com email ja confirmado (sem email de verificacao), para o dono entrar logo. Risco: qualquer pessoa pode criar conta; so ve a propria loja vazia. Rever com SMTP e confirmacao na Fase 2.
- Utilizadores criados pelo dono: palavra-passe provisoria definida pelo dono, conta com email confirmado. Ao remover o ultimo vinculo a uma loja, a conta e apagada.
- A navegacao inferior esta no layout raiz, para as sessoes B e C a terem sem trabalho extra. Cada pagina deve chamar exigirContexto([papeis]) de @/lib/sessao.
- Paginas de /vendas, /mercadorias e /clientes pertencem a B e C; nao foram criadas. /caixa foi criada vazia por ser modulo futuro.

## Bloqueios e riscos
- A chave secreta do Supabase foi partilhada no chat. Recomenda-se rodar a chave quando a Sessao A terminar.
- Sem package-lock.json; a Vercel instala a partir do package.json.
- Codigo ainda nao compilado ate ao primeiro deploy (T10).

## Notas para as sessoes B e C
- Tabelas: public.lojas, public.membros, public.armazens (Loja = Armazem 1, Casa = Armazem 2).
- Funcoes: public.e_membro(p_loja uuid) boolean; public.papel_na_loja(p_loja uuid) text.
- Nas politicas RLS use public.e_membro(loja_id) e public.papel_na_loja(loja_id), com (select auth.uid()). Revoguem execute de anon.
- Componentes (@/components/ui): Button (fixo), BotaoSubmit, Card, Input (rotulo), Valor, BarraProgresso, Badge (alerta), BarraNavegacao, BotaoNovaVenda.
- Sessao: exigirContexto(papeis?) em @/lib/sessao devolve userId, email, lojaId, lojaNome, papel e redireciona se nao houver sessao, loja ou permissao.
- Utilitarios: formatarKz (@/lib/format), createClient (@/lib/supabase/server e client), modulos e permissoes (@/lib/modulos).

## Proximo passo
- T10: verificar o deployment de pre-visualizacao da feat/fundacao e corrigir o build se falhar.
