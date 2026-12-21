# Sessao N - Gestao de funcionarios

## Estado (2026-12-20 20:58 WAT)
- Fase 1 em curso. Branch feat/n-funcionarios-fase1. Fase NAO fechada.
- Migracao 1000_equipa_acesso APLICADA em producao (versao 20261220195212), registada em list_migrations. Aplicada diretamente em producao por decisao do Dono, SEM backup (nao existe backup; risco aceite pelo Dono) e sem ambiente protegido do GitHub.
- Ensaio antes de aplicar: bloco DO unico com migracao + testes, sempre terminado em RAISE EXCEPTION (reversao total). Resultado: TESTES_OK em todos os casos T1 a T10 (ver abaixo).
- Codigo da interface nesta branch, ainda SEM PR, SEM checks do GitHub Actions, SEM preview da Vercel verificado, SEM capturas 390/1440, SEM teste manual na loja de teste.

## Decisoes do Dono (2026-12-20)
- a) Entrada do funcionario: email.
- b) Salarios entram em Despesas e no Lucro. Fase 4. Exige alterar relatorio_mes, relatorio_dia, relatorio_serie, relatorio_semanas, dashboard_resumo e a regra de Despesas do CONTRATO.md (aprovacao).
- c) Turnos e tolerancia configuraveis pelo utilizador em Definicoes. Fase 3.
- d) Paleta do CONTRATO.
- e) Migracoes diretamente em producao.
- f) Excecao a regra so-aditiva: papel_na_loja e e_membro redefinidas (mesmo nome, argumentos e resultado) para a suspensao valer ja em todas as tabelas e funcoes.

## O que a migracao 1000 faz
- Tabelas novas funcionarios e funcionarios_salario (salario separado: so Dono e o proprio veem, por RLS). RLS ativo, so SELECT para authenticated; escrita so por funcoes SECURITY DEFINER (registar_funcionario, editar_funcionario, alterar_estado_funcionario, concluir_troca_palavra_passe).
- Triggers: funcionarios e membros nao se apagam (42501); nao ha segundo Dono; o papel do Dono nao muda; o Dono nao se suspende nem desliga; desligado nao volta; trigger em membros cria o funcionario automaticamente.
- Preenchimento dos 3 membros existentes (nome = parte local do email, estado ativo, salario 0).
- Nota: o 'apagar com historico' fica coberto por uma regra mais forte: nunca se apaga funcionario nem membro.

## Testes SQL (ensaio com reversao, producao)
T1 Dono ve a equipa; T2 Caixa ve so o proprio perfil; T3 salarios: Dono ve todos, Caixa so o seu e nunca o do Dono; T4 isolamento por loja (outra loja ve 0 e nao regista); T5 Caixa nao regista funcionarios; T6 salario do funcionario sem acesso visivel so ao Dono; T7 apagar funcionario e membro recusado (como Dono e como superutilizador); T8 suspensao imediata (papel nulo, nao e membro, nao ve membros, ve so o seu estado) e reativacao; T9 desligado nao volta; T10 Dono nao suspende/muda papel, segundo Dono recusado.
Nao coberto na Fase 1: auditoria so de acrescentar (Fase 2).
Ficheiros supabase/migrations/1000_equipa_acesso.sql e supabase/tests/1000_equipa_acesso.test.sql: por commitar (ver Pendentes).

## Avisos de seguranca (Supabase, apos aplicar)
- 42 avisos 0029 (SECURITY DEFINER executavel por authenticated), todos do padrao ja aceite; os novos: alterar_estado_funcionario, concluir_troca_palavra_passe, editar_funcionario, registar_funcionario (intencionais, validam o papel) e funcionarios_guarda, membros_guarda, membros_apos (funcoes de trigger; execute ainda concedido a authenticated por defeito do Supabase - a revogar numa migracao 1001).
- Protecao contra palavras-passe comprometidas desativada (ja conhecido).
- Avisos de desempenho: nao corridos ainda.

## Interface nesta branch
- /definicoes/utilizadores estendida: lista por funcionario (nome, papel, estado), Suspender/Reativar, formulario com campos essenciais e Ver mais, /definicoes/utilizadores/[id] para editar e desligar. Remover deixou de existir.
- Suspensao/desligamento: funcao na base + bloqueio da conta no Auth (ban) feito no servidor com a chave de servico.
- /trocar-palavra-passe (obrigatoria no primeiro acesso) e /acesso-suspenso; lib/sessao.ts redireciona.
- Nao verificado: typecheck (se os tipos gerados do Supabase nao conhecerem funcionarios, tera de se regenerar), lint, build.

## Risco imediato
A migracao esta em producao e a interface antiga em producao ainda tem o botao Remover (apaga membros), que agora e recusado pela base. Ate o merge, remover utilizadores falha; adicionar continua a funcionar.

## Pendentes
1. Commitar migracao e teste SQL na branch.
2. Abrir PR, correr GitHub Actions, preview da Vercel, loja de teste, capturas 390 e 1440.
3. Migracao 1001: revogar execute das funcoes de trigger a authenticated.
4. Avisos de desempenho.
5. Backup.
