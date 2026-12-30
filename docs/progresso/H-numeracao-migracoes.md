# Sessão H — Numeração das migrações

Revisão: 2026-12-29.

## Numeração

O intervalo 1104–1199 é uma proposta para a Sessão H, não uma lista de versões livres nem uma alteração ao `docs/CONTRATO.md`.

Na `main`, os prefixos 1100–1105, 1107, 1108 e 1118 estão ocupados. Os ficheiros 1108 e 1118 de `editar_funcionario_papel_membros` têm SQL executável idêntico; só muda o número no comentário inicial. São versões distintas no Git, mas redefinem a mesma função da mesma forma.

Antes de reservar um número, verificar a `main`, os PRs abertos e o histórico de produção. Um prefixo ausente da `main` pode já estar em uso em produção.

## Histórico de produção

Consultado em modo de leitura no Supabase em 2026-12-29:

- `0700_definicoes_loja` está registada como `20261217215910`. Os alertas de produto parado e validade dependem de `dias_parado` e `dias_validade` desta migração. Validar com a 0700 aplicada na base de teste, sem criar dados em produção.
- `editar_funcionario_papel_membros_1108` está registada como `20261229205522`. Não foi encontrado registo com o nome 1118. Não reaplicar a 1118 só para alinhar a numeração: o SQL executável é idêntico ao da 1108.
- `editar_funcionario_papel_membros_1106` é o registo histórico `20261223152956`, da Sessão N. No PR #90, o ficheiro 1106 foi renumerado para 1118 no Git, sem alteração ao SQL executável. Isso não renomeou o registo em produção.
- `dashboard_armazem_1105` consta do histórico de produção e tem o ficheiro `1105_dashboard_armazem.sql` na `main`. Já `acesso_proprio_activo_1106` e `stock_minimo_1111` constam do histórico, mas não têm ficheiro correspondente na listagem consultada da `main`. Não tratar 1106 nem 1111 como livres.

Alterar o histórico, aplicar migrações em produção ou fazer merge exige aprovação explícita e separada do Dono.
