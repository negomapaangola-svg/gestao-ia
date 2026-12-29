# Sessao Q - Modal do Criador a entrada

## Estado (2026-12-24, 23:50 WAT)
Branch feat/q-modal-criador, criada da main (commit 803bf89). PR pequeno, sem migracao. Merge so com aprovacao explicita do Dono.

## Decisoes do Dono (2026-12-24)
- Excecao a regra "sem boas-vindas" so para este modal: texto aprovado e registado em docs/CONTRATO.md (secao Sessao Q).
- Cores: as do pedido (#F5F0E8, #1E1E1E, #0E9A6B, #E8E2D6), exclusivas deste modal e definidas em features/criador/config.ts. Os tokens da identidade (Sessao J) nao mudam.

## O que foi feito
- features/criador/config.ts: nome, numero, mensagens, cores, rotas sem modal e link do WhatsApp.
- components/modal-criador.tsx: role=dialog, aria-modal, foco no botao principal, foco preso, Esc, toque fora, foco devolvido ao fechar.
- app/(auth)/actions.ts: a seguir ao login bem-sucedido (e depois da verificacao de acesso bloqueado) deixa o cookie de ponte gia_criador. O browser le-o, passa a marca para o sessionStorage e apaga o cookie. Nada vai para a base de dados e nao se recolhem dados de utilizacao.
- app/layout.tsx: mostra o modal so com sessao iniciada.
- e2e/ajudas.mjs: entrarNaUI fecha o modal; entrarSemFecharModal deixa-o aberto para os testes da Sessao Q.
- Testes: features/criador/config.test.ts (unitarios) e e2e/tests/06-modal-criador.spec.mjs (papeis, mudar de ecra, recarregar, novo login, Esc, fora da caixa, link, login, conta suspensa).

## Dependencias e riscos
- Sessao O (login seguro) continua aberta: a Fase 2 pode mexer em app/(auth)/actions.ts. A alteracao desta sessao e de tres linhas junto ao redirect final. Partiu-se da main atual.
- Sessao P (menu por papel): nao ha PR aberto; o layout recebe so uma linha.
- O repositorio nao tem script de lint; a verificacao de codigo fica no typecheck, nos testes unitarios e nos de interface.
- O teste da conta suspensa assume funcionarios.estado = 'suspenso'; se a coluna for outra, corrige-se no PR.

## Por fazer
- Checks do GitHub Actions e deployment da Vercel (evidencia no PR).
- Capturas a 390 e 1440 px e testes manuais no preview, na loja de teste: pendentes do Dono (sem browser nesta sessao).
- Aprovacao do merge pelo Dono.
