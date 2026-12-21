# Sessao N - Gestao de funcionarios

## Estado (2026-12-21 21:45 WAT)
- Fase 1 INTEGRADA na main: PR #27, merge commit 31df550 (cabeca da branch 93e4617). Checks verdes nesse commit: qualidade, verificar, sql, e2e, Vercel Preview Comments.
- Migracoes 1000 a 1003 aplicadas em producao (1000: 20261220195212; 1001: 20261221103323; 1002: 20261221110439; 1003: 20261221122152).
- Dono reporta (2026-12-21): testes feitos na main e ecra Equipa e contactos confirmado. Nao ficaram registados item a item os restantes testes manuais (modais, toasts, libertar email). Capturas 390/1440 nao registadas.
- Deploy de producao da Vercel: nao verificado por esta sessao.

## Decisoes do Dono
2026-12-20:
- a) Entrada do funcionario: email.
- b) Salarios entram em Despesas e no Lucro. Fase 4. Exige alterar relatorio_mes, relatorio_dia, relatorio_serie, relatorio_semanas, dashboard_resumo e a regra de Despesas do CONTRATO.md (aprovacao).
- c) Turnos e tolerancia configuraveis pelo utilizador em Definicoes. Fase 3.
- d) Paleta do CONTRATO.
- e) Migracoes diretamente em producao.
- f) Excecao a regra so-aditiva: papel_na_loja e e_membro redefinidas (mesmo nome, argumentos e resultado) para a suspensao valer ja em todas as tabelas e funcoes.

2026-12-21:
- g) Todos os membros ativos da loja veem os contactos da equipa (Dono incluido): nome, email, telefone, papel, funcao e turno. Nunca salario, estado nem motivo. Substitui a regra da Fase 1 em que cada funcionario so via o proprio perfil. Funcionarios suspensos ou bloqueados nao aparecem na lista de contactos.
- h) Suspender, Bloquear e Reativar pedem sempre confirmacao num modal.
- i) Toast no topo ao adicionar funcionario, suspender, bloquear, reativar e guardar alteracoes. O botao Ver so aparece quando a alteracao se ve noutro ecra: adicionar e mudar de estado abrem a ficha do funcionario; Guardar alteracoes nao tem Ver.
- j) Ao bloquear, o email da conta e libertado (passa a bloqueado-<id>@bloqueado.invalid) para poder ser usado por outro funcionario. Suspender nao liberta. Se o bloqueio falhar, o email original e restaurado. O Dono nao pode ser bloqueado.

## Migracoes
- 1000_equipa_acesso: tabelas funcionarios e funcionarios_salario, RLS (so SELECT para authenticated), triggers de protecao (funcionarios e membros nao se apagam, um so Dono, papel do Dono fixo, desligado nao volta, trigger em membros cria o funcionario), e_membro e papel_na_loja respeitam o estado, funcoes registar_funcionario, editar_funcionario, alterar_estado_funcionario (3 argumentos) e concluir_troca_palavra_passe.
- 1001_salario_periodo: periodo, periodo_usado e dias_semana em funcionarios_salario; definir_salario; revoga execute das funcoes de trigger a authenticated.
- 1002_motivo_bloqueio: estado_motivo, estado_alterado_em, estado_alterado_por; alterar_estado_funcionario com motivo (4 argumentos; a de 3 deixa de ser executavel); dados_acesso_bloqueado. O passo que limpa banned_until so corre se a coluna existir (a base dos testes nao a tem).
- 1003_equipa_contactos: funcao equipa_contactos(p_loja), SECURITY DEFINER, so devolve dados a membros ativos da loja, so funcionarios ativos.

## Aviso: 1000_equipa_acesso.sql esta reconstruido
O ficheiro supabase/migrations/1000_equipa_acesso.sql NAO e o original (nunca tinha sido commitado). Foi reconstruido em 2026-12-21 a partir do esquema real da producao e das migracoes 1001 e 1002, so para a base de testes do CI conseguir correr as migracoes. Nao ha efeito em producao.
Limites conhecidos da reconstrucao:
- A funcao concluir_troca_palavra_passe foi acrescentada depois (commit 7050d53), com a definicao copiada da producao por pg_get_functiondef. O revoke de public e anon nao vem da producao: la so se leu o acesso atual (postgres, authenticated, service_role).
- Ordem exata das instrucoes e permissoes de execucao das restantes funcoes inferidas, nao copiadas.
- supabase/tests/1000_equipa_acesso.test.sql (T1 a T10) nao existe no repositorio e o conteudo original nao esta disponivel; continua por commitar.

## Correcoes feitas para os checks passarem
- 1002: passo banned_until condicionado a existir a coluna.
- supabase/tests/0800_vendas_em_espera.test.sql: retiradas as duas insercoes do Dono (a criacao da loja ja o regista e membros_guarda recusa o segundo).
- Contrato visual (e2e 04): removido o amarelo #D4A017. Etiqueta Suspenso em cinzento; botao Suspender e confirmacao do modal em carvao.

## Interface
- /definicoes/utilizadores: lista, adicionar, /definicoes/utilizadores/[id] para editar e mudar o estado (Suspender, Reativar, Bloquear). Remover nao existe.
- /equipa: contactos da equipa para quem nao e Dono; link Equipa e contactos em Definicoes. O Dono acede pelo Utilizadores.
- components/ui/modal-confirmar.tsx e components/ui/aviso-topo.tsx (toast no topo; provider so em app/definicoes/utilizadores/layout.tsx).
- /trocar-palavra-passe (obrigatoria no primeiro acesso) e /acesso-suspenso.

## Pendentes
1. Escrever e commitar supabase/tests/1000_equipa_acesso.test.sql (T1 a T10), no estilo dos testes 0700 e 0800.
2. Os funcionarios bloqueados antes da alteracao j) continuam com o email preso; libertar a mao se for preciso.
3. Toast: existe tambem components/ui/toast.tsx na main (design). Unificar com aviso-topo.tsx e alargar a outros ecras.
4. Capturas 390 e 1440 e registo dos testes manuais por item.
5. Verificar o deploy de producao da Vercel.
6. Avisos de seguranca e de desempenho do Supabase por rever.
7. Backup (nao existe; risco aceite pelo Dono).
8. Auditoria so de acrescentar (Fase 2). Salarios em Despesas e Lucro (Fase 4). Turnos configuraveis (Fase 3).
