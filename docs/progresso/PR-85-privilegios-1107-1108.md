# PR #85 - Privilegios (1107) e editar_funcionario (1108)

Data: 2026-12-29 (Africa/Luanda)

## Resultado

PR #85 integrado na main por squash, commit 0275ed0c3fe5157f2599b8ec8abdb94620e602da (cabeca da branch: 1e9795a2ee8dbf232455f40f1f2145d904875ebe). Migracoes 1107 e 1108 aplicadas em producao (projeto Gestao IA, ilvwgmttdcrbhgepfpfi, Postgres 17).

## Migracoes

- 1107_restringir_apagamento_e_privilegios: remove as politicas lojas_delete e armazens_delete; retira TRUNCATE, TRIGGER, REFERENCES e MAINTAIN (MAINTAIN so em Postgres 17+) a authenticated e anon nas tabelas existentes de public e nos privilegios por defeito do postgres em public. Aplicada em producao como restringir_apagamento_e_privilegios_1107.
- 1108_editar_funcionario_papel_membros: editar_funcionario passa a atualizar tambem membros.papel quando o funcionario tem conta e nao e Dono. Mesma assinatura e mesmas verificacoes. Aplicada em producao como editar_funcionario_papel_membros_1108.
- Numeracao: 1105 e 1106 ja estavam ocupadas em producao por dashboard_armazem_1105 e acesso_proprio_activo_1106.

## CI (GitHub Actions)

Os jobs falharam em segundos a 2026-12-24 (causa indicada pelo Dono: bloqueio de faturacao do GitHub Actions). Repetidos a 2026-12-29 no commit 1e9795a, todos com sucesso: sql (cerca de 37 s), qualidade (cerca de 46 s), verificar (cerca de 43 s), e2e (cerca de 2 min 49 s). Check do Vercel Preview Comments: sucesso.

## Verificacoes SQL em producao

Antes (so leitura): 4 tabelas com privilegios a retirar (lojas, membros, armazens, produtos_venda); politicas lojas_delete e armazens_delete presentes; 22 tabelas em public, todas com RLS; funcao editar_funcionario(uuid,uuid,text,text,text,text,date,numeric,text) existente; papel_na_loja e funcionarios_salario existentes.

Depois (so leitura): politicas de apagamento = 0; tabelas com TRUNCATE, TRIGGER, REFERENCES ou MAINTAIN para authenticated ou anon = 0; privilegios por defeito do postgres para tabelas em public: anon=arwd, authenticated=arwd; funcao editar_funcionario instalada referencia public.membros.

## Limites e riscos

- Aplicadas sem backup com restauro verificado (pendente da Sessao G). Decisao do Dono em 2026-12-29.
- Os privilegios por defeito do role supabase_admin em public nao foram alterados (fora do ambito da 1107).
- Nao foi feita edicao real de funcionario em producao nem validacao no browser da sincronizacao de papel.
- Preview Vercel (commit 1e9795a) verificado como READY; nao foi feito teste manual completo.

## Pendente

1. Teste no browser em producao: login como Dono, Caixa e Armazem; mudar o papel de um funcionario de teste e confirmar as permissoes.
2. Backup com restauro verificado e teste de restauro (Sessao G).
3. Reconciliar o PR #76 (dashboard_armazem_1105) e recuperar o SQL de acesso_proprio_activo_1106 no repositorio.
4. Fase 3: G (definicoes, seguranca e backup), H (melhorias operacionais), I (testes, identidade visual e piloto).
