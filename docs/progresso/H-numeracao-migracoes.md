# Sessão H — Numeração das migrações

Revisão: 2026-12-29.

## Numeração

O intervalo 1104–1199 é uma proposta para a Sessão H, não uma lista de versões livres nem uma alteração ao `docs/CONTRATO.md`.

Na `main`, os prefixos 1100–1105, 1107, 1108 e 1118 já estão ocupados. Não há prefixos repetidos na listagem consultada. Os ficheiros 1108 e 1118 têm o mesmo sufixo (`editar_funcionario_papel_membros`); isso não é uma colisão de versão nem confirma que o SQL seja idêntico. Comparar ambos antes de propor qualquer alteração.

Antes de reservar um número, verificar novamente a `main`, os PRs abertos e o histórico de produção. A ausência de um prefixo na `main` não garante que esteja disponível.

## Dependência e produção

Os alertas de produto parado e validade leem `dias_parado` e `dias_validade` de `definicoes_loja` (migração `0700_definicoes_loja.sql`, Sessão G). O ficheiro consta da `main`; a aplicação em produção não foi confirmada nesta revisão. Validar com a 0700 aplicada numa base de teste, sem criar dados em produção.

Merge e aplicação de migrações em produção exigem aprovações explícitas e separadas do Dono.
