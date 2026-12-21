# Sessão P — Nova organização do menu

## Estado (2026-12-21)
- Branch `feat/menu-por-papel`, a partir da `main` no commit `747ea55`. Um PR. Sem migração.
- Commit 1 (`af8cff5`): navegação por papel, página Mais, Alertas do Armazém e guardas de rota.
- Commit 2: Armazém entra em Mercadorias, testes e2e de navegação e de acesso por endereço, script de testes unitários, este registo.
- Checks do GitHub Actions, deployment da Vercel, capturas a 390 e 1440 px e testes manuais no preview: pendentes. O merge só com aprovação do Dono.

## Inventário da navegação antes da sessão
- `components/ui/barra-navegacao.tsx`: uma só lista por papel, com barra inferior e, a partir de `md`, barra lateral.
- `lib/modulos.ts`: `MODULOS` com `papeis` filtrava só o menu. O item "Mais" apontava para `/definicoes`, sem grupos.
- `app/layout.tsx`: `getContexto()` e `modulosDoPapel(ctx.papel)`.
- `components/ui/cabecalho-marca.tsx`: só a marca, sem ícone no canto.
- Guardas de rota por página com `exigirContexto(papeis)`; o middleware (`lib/supabase/middleware.ts`) só valida sessão, não papel.
- Antes: `/definicoes` abria a qualquer papel (`exigirContexto()` sem lista) e `/mercadorias` abria ao Caixa. `/vendas`, `/clientes`, `/caixa` (Dono e Caixa) e `/relatorios` e `/definicoes/utilizadores` (Dono) já estavam protegidos.
- Alertas: `alertas_loja` (dados em `features/relatorios/dados.ts`, `lerAlertas`) devolve tipo, produto, nome, unidade e valor (dias ou quantidade). Não devolve dinheiro, lucro, cliente nem venda. O Armazém via-os no Início.

## O que muda
- `lib/modulos.ts` é a fonte única: `PAPEIS_ROTA` (rotas por papel) e `navegacaoDoPapel` (barra, Mais por grupos, ícone do canto, rota de entrada). Teste unitário garante que cada item do menu é uma rota que o próprio papel pode abrir.
- Dono: barra Início, Vendas, Mercadorias, Mais; Mais com Operação (Caixa, Relatórios) e Pessoas (Clientes, Funcionários); engrenagem Definições no canto.
- Caixa: barra Início, Vendas, Mais; Mais com Caixa e Clientes. Armazém: barra Mercadorias, Alertas, Mais; Mais só com Terminar sessão; entra em Mercadorias.
- `/definicoes` (e sub-rotas) só Dono; `/mercadorias` (e sub-rotas) só Dono e Armazém; `/alertas` só Armazém. Terminar sessão passa de Definições para o Mais e para a barra lateral.
- Ponto vermelho só com falta ou validade (Início do Dono, Alertas do Armazém). Se a leitura falhar, não mostra ponto nem zero.

## Dependências e pendentes
1. "O meu perfil" não existe em produção. O ícone de pessoa do Caixa e do Armazém fica escondido (`PERFIL_DISPONIVEL = false` em `lib/modulos.ts`) até o ecrã existir. Quando existir: criar `/perfil` para `caixa` e `armazem`, acrescentar a rota a `PAPEIS_ROTA`, pôr a constante a `true` e acrescentar o teste do ícone.
2. Funcionários: não há módulo próprio. O item aponta para `/definicoes/utilizadores` (só Dono), que existe em produção.
3. Alertas do Armazém com produto parado: o contrato diz que `alertas_loja` só devolve "parado" ao Dono. Para o Armazém ver produto parado é preciso uma migração aditiva à função, com teste SQL em transação terminada em ROLLBACK, aplicada só com aprovação do Dono e depois de confirmar o backup (o registo N diz que não existia backup). Não incluída neste PR.
4. `/equipa` (contactos) continua a existir, mas já não tem link no menu.
5. Proposta de alteração ao CONTRATO.md, a aprovar pelo Dono: ver abaixo.

## Proposta de texto para o CONTRATO.md (não aplicada)
Navegação por papel. Cada papel tem a sua barra inferior e o seu Mais; o que está na barra não se repete no Mais. Dono: Início, Vendas, Mercadorias, Mais (Operação: Caixa, Relatórios; Pessoas: Clientes, Funcionários; Terminar sessão), mais a engrenagem de Definições no canto superior direito. Caixa: Início, Vendas, Mais (Caixa, Clientes só para pagamentos de fiado, Terminar sessão), mais o ícone O meu perfil. Armazém: Mercadorias, Alertas, Mais (Terminar sessão), mais o ícone O meu perfil; entra em Mercadorias. Análise é o mesmo que Relatórios e o grupo Gestão não existe. Um item só aparece no menu se o papel puder abrir a rota. A restrição é aplicada na rota e na base de dados, não só no menu. Itens cujo ecrã ainda não existe ficam escondidos. O ecrã Alertas do Armazém só mostra falta, validade e produto parado, sem valores de dinheiro, lucro, cliente nem venda.

## Evidência (a preencher)
- GitHub Actions: pendente.
- Vercel (deployment READY e domínio): pendente.
- Supabase: sem migração.
- Capturas a 390 e 1440 px dos 3 papéis: pendentes (preview da Vercel, loja de teste).
