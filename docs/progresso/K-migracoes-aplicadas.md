# Sessao K - Migracoes aplicadas em producao

Historico lido no Supabase (projeto Gestao IA, list_migrations) em 2026-12-20. Este ficheiro so regista; nao contem SQL executavel. O SQL aplicado fica no historico de migracoes do Supabase e no historico do Git.

| Versao Supabase | Nome | Funcao | Leitura/escrita |
|---|---|---|---|
| 20261219202531 | k_0900_relatorio_semanas | relatorio_semanas | so leitura, so Dono |
| 20261220121648 | k_0901_relatorio_dia | relatorio_dia | so leitura, so Dono |
| 20261220122018 | k_0902_lucro_hoje_com_despesas | dashboard_resumo (Lucro de Hoje desconta despesas) | so leitura |
| 20261220125145 | k_0903_relatorio_serie | relatorio_serie | so leitura, so Dono |

As quatro estao aplicadas e aprovadas pelo Dono. A opcao B (cor do lucro) nao cria migracoes.

Propostas em docs/propostas/ (K-0900, K-0901, K-0903): ja aplicadas; podem ser arquivadas (apagadas do repositorio) depois de aprovacao, porque o SQL ja consta do historico de migracoes. K-0902 nunca teve ficheiro de proposta.
