# Sessão N — Gestão de funcionários

## Estado (2026-12-22, 14:40 WAT)
- Fase 2 (histórico de auditoria) integrada na `main` pelo PR #32, com merge normal às 14:33 WAT de 22/12, no commit `34d2d3f` (HEAD do PR: `fc04f38`). O Dono aprovou o merge. Não foi aplicada nenhuma migração com o merge. O deploy de produção deste merge ainda não foi verificado.
- Commits da fase: `17887ca` (migração `1004` e teste SQL), `709a860` (assert do teste corrigido de 4 para 5), `2307673` (histórico na ficha), `f2be071` (histórico em ecrã próprio com ícone de relógio na ficha), `912a29d` e `fc04f38` (documentação).
- Os cinco checks do commit `fc04f38` passaram antes do merge: `qualidade`, `sql`, `verificar`, `e2e` (terminou às 14:20 WAT) e `Vercel Preview Comments`. Antes, os quatro checks do commit `f2be071` tinham passado e o check do Vercel não correu por webhook: a Vercel recusou o deploy automático por limite diário do plano gratuito (402). Preview criado à mão em 22/12 às 10:08 WAT: `dpl_4t5MoiFERuQuM43hmnfoLoMr1U4i`, estado READY, commit `f2be071`.
- Migração `1004_equipa_auditoria` aplicada em produção em 21/12, depois de aprovação do Dono. Verificado na base: migração registada, tabela `funcionarios_auditoria` com RLS ativa e função `historico_funcionario` criada. A tabela tinha 0 linhas nesse momento.
- Verificação posterior em produção: 1 evento, uma alteração salarial de Domingos Mabondo, às 23:53 WAT de 21/12, com autor identificado. Resultado de um teste manual; como a auditoria só se acrescenta, a linha não pode ser apagada.
- Em 22/12 o Dono encontrou o ícone de relógio no preview e confirmou. O Dono executou ainda os testes manuais do plano (eventos de edição, salário, estado com motivo e papel; histórico vazio e «Ver mais»; permissões de Caixa e Armazém; isolamento entre lojas) e confirmou que passaram. A confirmação é do Dono; não há registo individual por item. Não há capturas a 390 e 1440 px.
- Fase 1 integrada na `main` pelo PR #27 (`31df550`, branch `93e4617`). O Dono confirmou os testes na `main` e o ecrã Equipa e contactos. Não há registo individual dos testes manuais de modais, toasts ou reutilização do email, nem capturas a 390 e 1440 px.
- PR #29 integrado na `main` às 22:18 WAT, no commit `10a5d0d`. Antes do merge, os cinco checks do commit `2fa6ce0` passaram: `qualidade`, `verificar`, `sql`, `e2e` e `Vercel Preview Comments`. O `e2e` terminou às 22:07:36 WAT.
- O PR #29 integrou a documentação, a definição de `concluir_troca_palavra_passe` na migração reconstruída e os dois ficheiros de testes SQL. Não foi reaplicada nenhuma migração em produção.
- PR #30 (documentação) integrado na `main` no commit `742516c`, com os cinco checks verdes.
- Deploy de produção da Vercel verificado em 21/12 às 22:54 WAT: `dpl_HLnXcyWS1rYTXHPE8pKKzxtFPrPi`, estado READY, target production, commit `10a5d0d` (merge do PR #29).

## Decisões do Dono
- 20/12: entrada por email; salários em Despesas e Lucro na Fase 4, sujeitos à aprovação da alteração ao contrato e às funções de relatórios e dashboard; turnos e tolerância configuráveis em Definições na Fase 3; paleta do contrato; migrações diretamente em produção mediante aprovação. `papel_na_loja` e `e_membro` foram redefinidas sem alterar as assinaturas para a suspensão ter efeito imediato.
- 21/12: membros ativos veem os contactos dos funcionários ativos da sua loja (nome, email, telefone, papel, função e turno), sem salário, estado ou motivo. Suspensos e bloqueados saem dos contactos. Suspender, Bloquear e Reativar exigem modal. O toast aparece no topo; «Ver» abre a ficha quando se adiciona um funcionário ou se muda o estado, mas não aparece ao guardar alterações na própria ficha.
- Bloquear liberta o email da conta; suspender não liberta. Se o bloqueio falhar, o email original é restaurado. O Dono não pode ser bloqueado. A pessoa bloqueada continua na lista de Utilizadores.
- 22/12: o histórico de auditoria fica num ecrã próprio (`/definicoes/utilizadores/[id]/historico`), aberto por um ícone de relógio no topo da ficha, ao lado do Voltar. Só o Dono lê a auditoria.

## Migrações e interface
- `1000_equipa_acesso` (`20261220195212`): tabelas `funcionarios` e `funcionarios_salario`, leitura protegida por RLS, triggers de proteção e funções de registo, edição, mudança de estado e conclusão da troca de palavra-passe. O ficheiro foi reconstruído a partir do esquema de produção e das migrações seguintes; não é o original. A definição de `concluir_troca_palavra_passe` foi copiada do catálogo de produção no commit `7050d53`. A revogação explícita para `public` e `anon` não foi copiada do catálogo; a ordem original e algumas permissões foram inferidas.
- `1001_salario_periodo` (`20261221103323`): períodos de salário, dias por semana e revogação de execução das funções de trigger para `authenticated`.
- `1002_motivo_bloqueio` (`20261221110439`): motivo, data e autor da alteração; função de mudança de estado com quatro argumentos e `dados_acesso_bloqueado`. A limpeza de `banned_until` só corre se existir essa coluna.
- `1003_equipa_contactos` (`20261221122152`): contactos dos funcionários ativos, visíveis aos membros ativos da loja.
- `1004_equipa_auditoria` (aplicada em produção em 21/12): tabela `funcionarios_auditoria` que só se acrescenta (atualizar, apagar e truncar são bloqueados por trigger), leitura só pelo Dono da própria loja, gatilhos para registo, edição, estado (com motivo), papel e salário base, e função `historico_funcionario` (limite por omissão 20, máximo 100). Alterações sem efeito não geram linha. Alterações anteriores à migração não têm histórico.
- `/definicoes/utilizadores` e respetiva ficha permitem gerir a equipa sem apagar membros; `/equipa` mostra contactos aos restantes papéis. Mantêm-se `/trocar-palavra-passe` e `/acesso-suspenso`. O modal e o aviso no topo são usados em Utilizadores.
- Ecrã do histórico: mostra 7 eventos e «Ver mais» até aos 20 mais recentes, com ação, autor, data em Luanda e motivo. Distingue histórico vazio de histórico indisponível. Se o autor não tiver ficha em `funcionarios`, aparece «Autor não identificado».
- Correções anteriores de CI: inserções redundantes do Dono removidas do teste `0800`; amarelo removido do teste do contrato visual.

## Testes SQL integrados
- `supabase/tests/1000_equipa_acesso.test.sql` (`300459c`): regressão reescrita, não é o ensaio original. T1–T10 cobrem perfis, salários, isolamento entre lojas, registo, proteção contra remoção, suspensão, reativação e regras do Dono. T11 verifica que `concluir_troca_palavra_passe` só limpa a marca de quem chama. Os erros esperados verificam os códigos `42501`, `22023` e `23514`.
- `supabase/tests/1003_equipa_contactos.test.sql` (`2fa6ce0`): inclui casos para `equipa_contactos` e `dados_acesso_bloqueado`, com visibilidade dos contactos ativos, isolamento entre lojas e acesso ao próprio estado de bloqueio ou suspensão. Usa dados de teste numa transação com `ROLLBACK`, tal como o teste `1000`.
- O check `sql` passou no commit `2fa6ce0`. Em 21/12, às 22:59 WAT, o Dono confirmou que o teste `1003` passou, verde e sem erros, no job `sql`. A confirmação é do Dono; o log não foi lido diretamente.
- `supabase/tests/1004_equipa_auditoria.test.sql` (`17887ca`, corrigido em `709a860`): cobre os eventos, o autor, o limite, o isolamento entre lojas e a imutabilidade. O check `sql` passou nos commits `709a860`, `f2be071` e `fc04f38`.

## Pendentes
1. Verificar o deploy de produção do merge `34d2d3f` na Vercel.
2. Verificar se há funcionários bloqueados antes da correção com o email ainda preso. Só libertar manualmente se for necessário reutilizar o email.
3. Unificar `components/ui/toast.tsx` e `components/ui/aviso-topo.tsx` e avaliar a extensão a outros ecrãs.
4. Registar as capturas a 390 e 1440 px, da Fase 1 e do histórico da Fase 2, e os testes manuais da Fase 1 por item.
5. Rever os avisos de segurança e desempenho do Supabase.
6. Preparar backup; não existia no último registo e o risco foi aceite pelo Dono.
7. Limitações conhecidas da Fase 2: só o salário base é auditado (alterar apenas o período não gera evento) e a migração `1001` ainda não foi revista para decidir se o período também deve ser auditado. Fase 3: turnos configuráveis. Fase 4: salários em Despesas e Lucro.
