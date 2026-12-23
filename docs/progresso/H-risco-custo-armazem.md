# Sessão H — risco de acesso ao custo pelo Armazém

Data: 2026-12-23. Estado: aberto, sem correção nesta nota.

A definição versionada de `listar_mercadorias_gestao` em `supabase/migrations/0100_mercadorias.sql` devolve `preco_custo` e `preco_venda` ao Dono e ao Armazém. A lista de Mercadorias não apresenta o custo, mas omitir o campo na interface não restringe a resposta da função. Com ambos os preços é possível inferir a margem, que o contrato reserva ao Dono.

A revisão foi feita no código, sem consultar dados reais. Antes de uma correção separada, inventariar os fluxos de Mercadorias que usam o custo e validar as permissões no servidor com dados de teste, por papel e por loja. Esta nota não altera código, permissões nem migrações.
