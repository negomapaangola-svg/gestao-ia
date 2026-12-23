# Sessao H - numeracao das migracoes

Data: 2026-12-23

## Intervalo 1100-1103 ja ocupado

A main ja tem estas migracoes no intervalo que o contrato reservou a Sessao H:

- 1100_troca_palavra_passe_segura.sql
- 1101_search_path_definer.sql
- 1102_registar_funcionario_conta_nova.sql
- 1103_privacidade_integridade.sql

## Decisao

A Sessao H usa 1104-1199. O docs/CONTRATO.md ainda diz 1100-1199; ate o contrato ser atualizado, esta nota prevalece quanto a numeracao.

## Dependencia

Os alertas de parado e validade leem dias_parado e dias_validade de definicoes_loja (0700, Sessao G). A 0700 nao esta aplicada em producao. A H corre so com dados de teste, com a 0700 aplicada na base de teste.

## Producao

Migracoes em producao e merge so com aprovacao explicita e separada do Dono.
