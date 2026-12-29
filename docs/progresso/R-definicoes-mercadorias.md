# R - Definicoes de armazens e mercadorias em Mercadorias

Estado: PR em rascunho. Migracao 1104 por aplicar em producao (aprovada pelo utilizador; falta backup e aplicacao).

## O que muda
- Nova pagina /mercadorias/definicoes, acessivel ao Dono e ao Armazem: nome dos armazens, dias de produto parado e dias de validade proxima.
- Link Definicoes na pagina Mercadorias, so para Dono e Armazem. O Caixa nao ve nem acede.
- /definicoes/loja (so Dono) fica com nome da loja e moeda, mais link para as novas definicoes.
- Migracao 1104: renomear_armazem e guardar_definicoes_loja aceitam dono e armazem. Sem alteracao de tabelas.

## Testes
- supabase/tests/1104_definicoes_armazem.test.sql (termina em ROLLBACK).
- 0700_definicoes_loja.test.sql: removida a asserção de que o Armazem nao guarda definicoes.

## Pendente
- Aplicar a 1104 em producao com aprovacao e backup, depois do merge.
- Capturas de evidencia a 390 e 1440 px, com Dono, Armazem e Caixa.
- Numeracao: o PR #60 pode reservar o 1006; a 1104 e superior a 1103 (ultima na main).
