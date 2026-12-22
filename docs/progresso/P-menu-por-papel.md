# Sessão P — Nova organização do menu

## Estado (2026-12-22)
- Branch `feat/menu-por-papel-2`, criada a partir da `main` no commit `60ab858`. Substitui o PR #34 (branch `feat/menu-por-papel`), que ficou em conflito com a `main` em `package.json`. Sem migração.
- Checks do GitHub Actions, deployment da Vercel, capturas a 390 e 1440 px e testes manuais no preview: pendentes. O merge só com aprovação do Dono.

## O que muda
- `lib/modulos.ts` é a fonte única: `PAPEIS_ROTA` (rotas por papel), `navegacaoDoPapel` (barra, Mais por grupos, ícone do canto, rota de entrada) e `itensFolhaMais` (quadrados do Mais). Teste unitário garante que cada item do menu é uma rota que o próprio papel pode abrir.
- Dono: barra Início, Vendas, Mercadorias, Mais; engrenagem Definições no canto. O Mais abre um BottomSheet com quadrados (só ícone e nome), três por fila, na ordem Caixa, Clientes, Relatórios, Funcionários. A barra lateral (md+) mantém os grupos Operação e Pessoas.
- Caixa: barra Início, Vendas, Mais; quadrados Caixa e Clientes. Armazém: barra Mercadorias, Alertas, Mais; sem quadrados; entra em Mercadorias.
- Terminar sessão: botão vermelho com modal de confirmação. O Dono só o tem em Definições. Caixa e Armazém não têm Definições nem "O meu perfil"; até esse ecrã existir, mantêm o botão no Mais e na barra lateral.
- Definições deixa de ter o cartão Funcionários; chega-se a Funcionários pelo Mais. Os textos visíveis "Utilizadores" passam a "Funcionários" (título da lista e da mensagem de erro). A rota `/definicoes/utilizadores` não muda.
- `/definicoes` (e sub-rotas) só Dono; `/mercadorias` (e sub-rotas) só Dono e Armazém; `/alertas` só Armazém.
- Ponto vermelho só com falta ou validade (Início do Dono, Alertas do Armazém). Se a leitura falhar, não mostra ponto nem zero.

## Dependências e pendentes
1. "O meu perfil" não existe em produção. O ícone de pessoa do Caixa e do Armazém fica escondido (`PERFIL_DISPONIVEL = false` em `lib/modulos.ts`). Quando existir: criar `/perfil` para `caixa` e `armazem`, acrescentar a rota a `PAPEIS_ROTA`, pôr a constante a `true`, mover Terminar sessão para esse ecrã e acrescentar o teste do ícone.
2. Funcionários não tem módulo próprio: o item aponta para `/definicoes/utilizadores` (só Dono). O botão Voltar dessa lista ainda leva a `/definicoes`.
3. Formulários e avisos de Funcionários (por exemplo "Novo utilizador") não foram revistos para a mudança de nome.
4. Alertas do Armazém com produto parado: o contrato diz que `alertas_loja` só devolve "parado" ao Dono. Exige migração aditiva, com teste SQL em ROLLBACK, só com aprovação do Dono e backup confirmado. Fora deste PR.
5. `/equipa` (contactos) continua a existir, mas já não tem link no menu.
6. O vermelho do botão Terminar sessão é uma exceção pedida pelo Dono à regra de o vermelho servir só para alertas. O CONTRATO.md não foi alterado.

## Evidência (a preencher)
- GitHub Actions: pendente.
- Vercel (deployment READY e domínio): pendente.
- Supabase: sem migração.
- Capturas a 390 e 1440 px dos 3 papéis: pendentes (preview da Vercel, loja de teste).
