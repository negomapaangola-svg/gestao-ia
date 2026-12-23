# Sessão M — Registo dos PRs #66, #68 e #73 (2026-12-23)

Continuação de `M-ux-leis-prs-51-63.md`. `M-ux-leis.md` e `docs/CONTRATO.md` não foram alterados. Sem SQL, migrações, permissões nem dependências em nenhum dos três PRs. Cada merge foi confirmado pelo Dono.

**Validação.** Os testes são os checks do GitHub Actions; os logs detalhados do `e2e` não foram lidos. O #68 teve validação visual feita e aprovada pelo Dono. O #66 e o #73 não tiveram validação em browser, em móvel nem com leitor de ecrã, nem falha simulada.

## Resumo

| PR | Tema | Squash na `main` | Checks |
|---|---|---|---|
| #66 | Relatórios: falhas parciais | `1cdea77` | 5/5 com sucesso |
| #68 | Alertas: «Ver todos» | `0be3b6d` | 5/5 com sucesso |
| #73 | Relatórios: gráficos | `b0c483c` | 5/5 com sucesso (`e2e` concluído às 10:22 WAT) |

## #66 Relatórios: falhas parciais

As consultas deixam de falhar a página inteira: a falha de uma fica isolada no `Promise.all`. Se `lerSemCusto` falhar, aparece «Não foi possível verificar vendas sem custo».

## #68 Alertas: «Ver todos»

Com mais de 3 alertas, mantêm-se os três mais urgentes e aparece o link «Ver todos», que leva a `/alertas`. `TipoAlerta` contém exatamente `"falta" | "validade" | "parado"`.

## #73 Relatórios: gráficos

Branch `fix/m-relatorios-graficos`, cabeça `2e50d0d`. Só `features/relatorios/graficos.tsx`.
- Área única de toque que seleciona o ponto mais próximo na horizontal; interação por `click` ou toque curto.
- Tabela para leitores de ecrã em cada gráfico, com período e Vendas/Lucro ou Despesas; períodos sem dados aparecem como «Sem dados».
- Barras de Despesas em carvão a 40% (opção escolhida pelo Dono).
- `#fff` substituído por `stroke-branco`.

**Por validar.** Toque com poucos e muitos pontos, scroll sem seleção e leitura da tabela com leitor de ecrã.

## Pendências

- Botões Dia e Semana desativados nos Relatórios sem explicação.
- Validade e função SQL.
- Atomicidade em Definições.
- Animações partilhadas (`Toast`, `BottomSheet`).

## Reversão

Reverter o squash do PR em causa (#66, #68 ou #73). Sem dados nem migrações.
