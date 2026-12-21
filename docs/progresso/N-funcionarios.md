# Sessão N — Gestão de funcionários

## Estado (2026-12-21, 23:02 WAT)
- Fase 1 integrada na `main` pelo PR #27 (`31df550`, branch `93e4617`). O Dono confirmou os testes na `main` e o ecrã Equipa e contactos. Não há registo individual dos testes manuais de modais, toasts ou reutilização do email, nem capturas a 390 e 1440 px.
- PR #29 integrado na `main` às 22:18 WAT, no commit `10a5d0d`. Antes do merge, os cinco checks do commit `2fa6ce0` passaram: `qualidade`, `verificar`, `sql`, `e2e` e `Vercel Preview Comments`. O `e2e` terminou às 22:07:36 WAT.
- O PR #29 integrou a documentação, a definição de `concluir_troca_palavra_passe` na migração reconstruída e os dois ficheiros de testes SQL. Não foi reaplicada nenhuma migração em produção.
- PR #30 (documentação) integrado na `main` no commit `742516c`, com os cinco checks verdes.
- Deploy de produção da Vercel verificado em 21/12 às 22:54 WAT: `dpl_HLnXcyWS1rYTXHPE8pKKzxtFPrPi`, estado READY, target production, commit `10a5d0d` (merge do PR #29).

## Decisões do Dono
- 20/12: entrada por email; salários em Despesas e Lucro na Fase 4, sujeitos à aprovação da alteração ao contrato e às funções de relatórios e dashboard; turnos e tolerância configuráveis em Definições na Fase 3; paleta do contrato; migrações diretamente em produção mediante aprovação. `papel_na_loja` e `e_membro` foram redefinidas sem alterar as assinaturas para a suspensão ter efeito imediato.
- 21/12: membros ativos veem os contactos dos funcionários ativos da sua loja (nome, email, telefone, papel, função e turno), sem salário, estado ou motivo. Suspensos e bloqueados saem dos contactos. Suspender, Bloquear e Reativar exigem modal. O toast aparece no topo; «Ver» abre a ficha quando se adiciona um funcionário ou se muda o estado, mas não aparece ao guardar alterações na própria ficha.
- Bloquear liberta o email da conta; suspender não liberta. Se o bloqueio falhar, o email original é restaurado. O Dono não pode ser bloqueado. A pessoa bloqueada continua na lista de Utilizadores.

## Migrações e interface
- `1000_equipa_acesso` (`20261220195212`): tabelas `funcionarios` e `funcionarios_salario`, leitura protegida por RLS, triggers de proteção e funções de registo, edição, mudança de estado e conclusão da troca de palavra-passe. O ficheiro foi reconstruído a partir do esquema de produção e das migrações seguintes; não é o original. A definição de `concluir_troca_palavra_passe` foi copiada do catálogo de produção no commit `7050d53`. A revogação explícita para `public` e `anon` não foi copiada do catálogo; a ordem original e algumas permissões foram inferidas.
- `1001_salario_periodo` (`20261221103323`): períodos de salário, dias por semana e revogação de execução das funções de trigger para `authenticated`.
- `1002_motivo_bloqueio` (`20261221110439`): motivo, data e autor da alteração; função de mudança de estado com quatro argumentos e `dados_acesso_bloqueado`. A limpeza de `banned_until` só corre se existir essa coluna.
- `1003_equipa_contactos` (`20261221122152`): contactos dos funcionários ativos, visíveis aos membros ativos da loja.
- `/definicoes/utilizadores` e respetiva ficha permitem gerir a equipa sem apagar membros; `/equipa` mostra contactos aos restantes papéis. Mantêm-se `/trocar-palavra-passe` e `/acesso-suspenso`. O modal e o aviso no topo são usados em Utilizadores.
- Correções anteriores de CI: inserções redundantes do Dono removidas do teste `0800`; amarelo removido do teste do contrato visual.

## Testes SQL integrados
- `supabase/tests/1000_equipa_acesso.test.sql` (`300459c`): regressão reescrita, não é o ensaio original. T1–T10 cobrem perfis, salários, isolamento entre lojas, registo, proteção contra remoção, suspensão, reativação e regras do Dono. T11 verifica que `concluir_troca_palavra_passe` só limpa a marca de quem chama. Os erros esperados verificam os códigos `42501`, `22023` e `23514`.
- `supabase/tests/1003_equipa_contactos.test.sql` (`2fa6ce0`): inclui casos para `equipa_contactos` e `dados_acesso_bloqueado`, com visibilidade dos contactos ativos, isolamento entre lojas e acesso ao próprio estado de bloqueio ou suspensão. Usa dados de teste numa transação com `ROLLBACK`, tal como o teste `1000`.
- O check `sql` passou no commit `2fa6ce0`. Em 21/12, às 22:59 WAT, o Dono confirmou que o teste `1003` passou, verde e sem erros, no job `sql`. A confirmação é do Dono; o log não foi lido diretamente. A auditoria da Fase 2 não está coberta.

## Pendentes
1. Verificar se há funcionários bloqueados antes da correção com o email ainda preso. Só libertar manualmente se for necessário reutilizar o email.
2. Unificar `components/ui/toast.tsx` e `components/ui/aviso-topo.tsx` e avaliar a extensão a outros ecrãs.
3. Registar os testes manuais por item e as capturas a 390 e 1440 px.
4. Rever os avisos de segurança e desempenho do Supabase.
5. Preparar backup; não existia no último registo e o risco foi aceite pelo Dono.
6. Fase 2: histórico de auditoria com registos que só podem ser acrescentados. Fase 3: turnos configuráveis. Fase 4: salários em Despesas e Lucro.
