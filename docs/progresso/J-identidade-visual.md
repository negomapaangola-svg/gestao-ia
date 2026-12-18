# Sessão J — Identidade visual (Fases 1–3)

## Marco 1 — PR #12 integrada na main (2026-12-18, WAT)

- PR #12: https://github.com/negomapaangola-svg/gestao-ia/pull/12
- Escopo conferido antes do merge: exactamente 45 ficheiros, todos em `design/icons/`, `design/logo/`, `design/tokens/` e `docs/identidade/fase1/`. Nenhum ficheiro da aplicação foi alterado.
- Método: merge commit normal do repositório.
- Commit integrado na `main`: `2ea328566f8f800418a88bfb944d059d51f9edd2`.
- Verificação posterior: a branch `main` aponta para esse commit e o PR #12 está fechado como merged.
- Branch `identidade/fase1` mantida porque o PR #13 ainda dependia dela no momento da integração.
- Checks `sql`, `qualidade` e `e2e` concluíram com sucesso; Playwright desktop/telemóvel e recolha de evidências também concluídos.
- Vercel no PR #12: preview falhou por limite de deployments do plano gratuito (`api-deployments-free-per-day`, mais de 100 deployments; mensagem indicou aguardar 24 horas/1 dia). A consulta da conta Vercel para confirmar o deployment de produção do commit integrado foi recusada com 403; por isso, a existência e o estado desse deployment não ficam confirmados neste registo.

## Marco 2 — PR #13 integrado na main (2026-12-18, WAT)

- PR #13: https://github.com/negomapaangola-svg/gestao-ia/pull/13.
- Por autorização explícita do Dono, a base foi alterada de `identidade/fase1` para `main`.
- Verificação antes do merge: base `main`, head `58b6c833cfbf72fafedc3bb48bea34fc94700bf2`; diff limitado a 7 ficheiros, 236 adições e 0 remoções, apenas em `design/components/fase2/` e `docs/identidade/fase2/`.
- Merge normal confirmado; PR fechado como merged. Merge commit: `ceb776efff0591a4bbbf4624cb3699cd0aa956bc`.
- Verificação posterior: a branch `main` apontou para o commit de merge.
- O Vercel GitHub bot reportou o preview do PR #13 como `Ready`: https://gestao-ia-git-identidade-fase2-negomapaangola-svg.vercel.app. Isto confirma o preview, não uma publicação em produção.
- A consulta de workflows para o head do PR #13 não devolveu check runs; os checks `sql`, `qualidade` e `e2e` conhecidos eram os do commit-base da main após a integração do PR #12.

## Marco 3 — PR #14 (Fase 3; validação HTML/maquetas aprovada, React pendente)

- PR #14: https://github.com/negomapaangola-svg/gestao-ia/pull/14. Mantido aberto e sem merge.
- Correcção em `design/components/fase3/feedback.tsx`: callback `close` guardada em `closeRef`; o efeito do listener de teclado depende apenas de `[open, ref]` e chama `closeRef.current()` ao receber Escape.
- A 18/12/2026, o Dono registou aprovação da validação visual manual do preview HTML e das maquetas do ZIP actualizado, a 390 px e 1440 px, incluindo menus por papel, aviso acima da barra inferior, navegação com Tab e Shift+Tab, fecho com Esc e devolução do foco.
- Limitação expressa pelo Dono: a validação cobre apenas o preview HTML e as maquetas. Não cobre os componentes React dentro do site; estes serão validados no PR de integração.
- O registo foi acrescentado a `docs/identidade/fase3/VALIDACAO.md`; a checklist React continua pendente para o PR de integração.
- A alteração documental foi feita na branch `identidade/fase3` em commit separado: `37fb81f1d3c97fdfb5fa906ff61a2216b741732e`.
- Este ficheiro de progresso foi acrescentado à branch `identidade/fase3` em commit próprio, para que o registo acompanhe o PR #14 e apareça no diff após a mudança de base proposta.
- Head anterior à actualização documental: `5b199ce043e36ba77c9417c8dde10167b76474b6`. O SHA mais recente e os checks serão reconsultados após os commits documentais.
- A listagem de deployments Vercel para o projecto foi recusada com HTTP 403 (forbidden); por isso, não foi possível confirmar deployment associado ao commit da Fase 3 através dessa consulta.
- PR #14 ainda tem base `identidade/fase2`. A mudança de base para `main` é apenas proposta e aguarda autorização explícita do Dono. Merge também depende de autorização explícita separada.
- Manter todas as branches `identidade/*`; não apagar nenhuma até indicação do Dono.

## Limites globais

- Não alterar a aplicação, `docs/CONTRATO.md`, Supabase, segredos ou configuração de produção durante esta etapa.
- A aprovação visual do preview/maquetas da Fase 3 não é aprovação dos componentes React integrados.
