# Sessao A - Fundacao (feat/fundacao)

## Estado geral
- Progresso: 40%
- Fase atual: Fase 1. T1, T2, T3, T4 e T9 feitas. A seguir: autenticacao (T5), criar loja (T6) e utilizadores (T7).

## Checklist
- [x] T1 Documento de progresso (2026-12-17 00:02 WAT)
- [x] T2 Estrutura da aplicacao (2026-12-17 00:10 WAT). Next 15, TypeScript, Tailwind 3, supabase-js e ssr, PWA basica (manifest, icone, service worker minimo)
- [x] T3 Design system em components/ui (2026-12-17 00:10 WAT)
- [x] T4 Migracoes Supabase 0001 aplicadas e guardadas (2026-12-16 23:55 WAT). Falta correr get_issues no fim e testes (T11)
- [ ] T5 Autenticacao
- [ ] T6 Criar loja
- [ ] T7 Definicoes, utilizadores e permissoes
- [ ] T8 Navegacao (componentes e lib/modulos.ts ja existem; falta ligar ao layout com o papel)
- [x] T9 Variaveis de ambiente na Vercel (2026-12-17 00:01 WAT)
- [ ] T10 Deploy e verificacao
- [ ] T11 Testes
- [ ] T12 Pull request

## Registo (mais recente primeiro)
- 2026-12-17 00:10 WAT - Estrutura Next.js e design system. Ficheiros: package.json, tsconfig.json, tailwind.config.ts, app/, components/ui/, lib/. Commit: ver historico da branch feat/fundacao.
- 2026-12-17 00:02 WAT - Documento de progresso criado e migracao 0001_fundacao guardada. Commit b65c773.
- 2026-12-17 00:01 WAT - Vercel (gestao-ia): criadas NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY (Production, Preview, Development).
- 2026-12-17 00:00 WAT - Vercel (gestao-ia): criada SUPABASE_SECRET_KEY (sensivel em Production e Preview; encriptada em Development).
- 2026-12-16 23:55 WAT - Supabase: aplicada migracao 0001_fundacao. Tabelas lojas, membros, armazens; funcoes e_membro, papel_na_loja, lojas_apos_inserir; trigger lojas_apos_inserir; RLS e politicas.

## Decisoes
- Contrato lido e nao alterado.
- SUPABASE_SECRET_KEY em Development e do tipo encrypted, porque a Vercel nao permite o tipo sensitive nesse ambiente.
- Funcoes e_membro e papel_na_loja ficam executaveis por authenticated (exigido pelo contrato e pelo RLS). O advisor 0029 avisa disto; e intencional. Ambas so leem o proprio utilizador via auth.uid().
- Membros: o dono so pode inserir caixa ou armazem; o dono original e criado pelo trigger e nao pode ser removido nem alterado.
- lojas.dono_id tem default auth.uid().
- Tailwind 3 (config simples) com paleta fechada: bege, carvao, verde, vermelho, cinza (mais branco). Tailwind nao gera outras cores.
- Dinheiro formatado como 8.250 Kz (ponto nos milhares, virgula nos decimais so quando existem).
- Service worker minimo, sem cache, apenas para instalacao. Cache offline fica para fase posterior.

## Bloqueios e riscos
- A chave secreta do Supabase foi partilhada no chat. Recomenda-se rodar a chave quando a Sessao A terminar.
- Ainda nao ha package-lock.json no repositorio; a Vercel instala a partir do package.json.

## Notas para as sessoes B e C
- Tabelas: public.lojas, public.membros, public.armazens (Loja = Armazem 1, Casa = Armazem 2).
- Funcoes: public.e_membro(p_loja uuid) boolean; public.papel_na_loja(p_loja uuid) text (dono, caixa, armazem).
- Nas vossas politicas RLS use public.e_membro(loja_id) e public.papel_na_loja(loja_id), com (select auth.uid()).
- Revoguem execute de anon nas vossas tabelas e funcoes.
- Componentes (import de @/components/ui): Button (prop fixo para ficar em baixo), Card, Input (prop rotulo), Valor (valor, tamanho), BarraProgresso (pago, total), Badge (alerta), BarraNavegacao, BotaoNovaVenda.
- Utilitarios: formatarKz em @/lib/format; createClient em @/lib/supabase/client e @/lib/supabase/server; modulos e permissoes em @/lib/modulos.

## Proximo passo
- T5: autenticacao com middleware, login, registo e terminar sessao.
