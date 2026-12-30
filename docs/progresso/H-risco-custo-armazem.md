# Sessão H — risco de acesso ao custo pelo Armazém

Data: 2026-12-23. Estado: aberto, sem correção nesta nota.

A definição versionada de `listar_mercadorias_gestao` em `supabase/migrations/0100_mercadorias.sql` devolve `preco_custo` e `preco_venda` ao Dono e ao Armazém. A lista de Mercadorias não apresenta o custo, mas omitir o campo na interface não restringe a resposta da função. Com ambos os preços é possível inferir a margem, que o contrato reserva ao Dono.

A revisão foi feita no código, sem consultar dados reais. Antes de uma correção separada, inventariar os fluxos de Mercadorias que usam o custo e validar as permissões no servidor com dados de teste, por papel e por loja. Esta nota não altera código, permissões nem migrações.

## Atualização — 2026-12-30

- `lista_compras` (migração `0804`) também devolve `preco_custo` ao Armazém. O Dono decidiu mantê-lo (registado em `O-login-seguro.md`), por isso o risco de inferir a margem inclui esta função, além de `listar_mercadorias_gestao`.
- As funções novas da H não alargam o risco: `custos_produtos` (`1109`) só devolve custo ao Dono, e `estado_mercadorias` (`1108`) só devolve margem e `Parado` ao Dono; para o Caixa e o Armazém vêm nulos, calculados no servidor.
- A correção de `listar_mercadorias_gestao` e `lista_compras` continua por fazer e precisa de aprovação do Dono.
