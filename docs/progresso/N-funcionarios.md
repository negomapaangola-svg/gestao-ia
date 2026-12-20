# Sessao N - Gestao de funcionarios

## Estado
- Fase 1 em preparacao (2026-12-20 20:40 WAT). Branch feat/n-funcionarios-fase1.
- Base: Supabase Gestao IA (ilvwgmttdcrbhgepfpfi), 21 migracoes registadas, ultima k_0903_relatorio_serie. Migracoes da N: 1000+.

## Decisoes do Dono (2026-12-20)
- a) Entrada do funcionario: email.
- b) Salarios entram em Despesas e no Lucro. Implica alterar relatorio_mes, relatorio_dia, relatorio_serie, relatorio_semanas e dashboard_resumo e a regra de Despesas em docs/CONTRATO.md (f_ler_despesas le so saidas do Caixa). Fica para a Fase 4 e exige aprovacao de alteracao ao CONTRATO.
- c) Horas dos turnos e tolerancia: definidas pelo utilizador em Definicoes (sem valores fixos no codigo). Fase 3.
- d) Paleta: a do CONTRATO (#F8FAFC fundo, #0B3F43 texto e dinheiro, #0F766E acao principal, #B4534B alerta, #E2E8E6 bordas).
- e) Migracoes aplicadas diretamente em producao, sem ambiente protegido do GitHub. Mantem-se: backup confirmado antes, testes SQL com ROLLBACK, aprovacao explicita por fase.

## Lista de Utilizadores atual
- app/definicoes/utilizadores: le membros(user_id, papel) e o email via Auth admin. Cria conta com email e palavra-passe (min. 8). Botao Remover apaga membros e o utilizador no Auth: a Fase 1 substitui por Suspender e Desligar (nao existe apagar).
- membros nao tem nome, telefone nem estado. O modulo estende esta lista.

## Autoria por tabela
| Tabela | Autor |
|---|---|
| vendas | criado_por |
| pagamentos_venda | sem coluna; via vendas.criado_por |
| recebimentos_fiado | criado_por |
| caixa_movimentos | criado_por (anulavel em linhas antigas) |
| fecho_caixa | fechado_por, reaberto_por |
| entradas_stock | criado_por |
| produtos | sem autor nem historico |
| vendas_em_espera | criado_por |
| definicoes_loja | atualizado_por |
| transferencias | sem tabela; funcao da 0804 por inspecionar |

## Riscos
- Sem ambiente de teste nem de restauro; loja de teste sera uma segunda loja na mesma base.
- Backup com restauro testado nao existe (G-definicoes). Bloqueia a aplicacao de migracoes ate confirmacao do estado do backup.
