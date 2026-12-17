# Progresso — Sessão B (Mercadorias)

## Estado geral
100% — concluída. Fred confirmou que o teste no navegador correu bem em 2026-12-17 às 12:03 WAT. O [PR #3](https://github.com/negomapaangola-svg/gestao-ia/pull/3) foi integrado na `main` às 12:06 WAT, depois da Sessão A. O deploy de produção não foi verificado nesta atualização.

## Checklist (2026-12-17, WAT)
- [x] T1 Documento de progresso — 00:00
- [x] T2 Migração `0100_mercadorias` aplicada às 00:05 e guardada no repositório; avaliação de segurança registada às 00:20
- [x] T3 Lista em `/mercadorias` — 09:41
- [x] T4 Formulário em `/mercadorias/entrada` — 09:41
- [x] T5 Confirmação e escolha do armazém — 09:41
- [x] T6 Vista de venda sem custo e função de gestão — 00:05
- [x] T7 Tipos em `features/mercadorias/tipos.ts` — 09:41
- [x] T8 Testes SQL em transação revertida — 09:44
- [x] T9 Pré-visualização READY — cerca das 10:00; validação no navegador confirmada às 12:03
- [x] T10 PR #3 aberto às 09:57; merge autorizado e concluído às 12:06

## Registo (2026-12-17, WAT)
- 12:16 — Atualização documental posterior ao merge, em `docs/progresso/B-mercadorias.md`.
- 12:06 — Merge do PR #3 na `main`: [3981294](https://github.com/negomapaangola-svg/gestao-ia/commit/39812941a5f1fd538e4d731dc44ca61eed716737).
- 12:03 — Fred confirmou a validação no navegador.
- Cerca das 10:00 — [Pré-visualização READY](https://gestao-6bc2szula-negomapaangola-svg.vercel.app), commit `5a552c6`; `/mercadorias` e `/mercadorias/entrada` compiladas. A pré-visualização é protegida pelo SSO da Vercel.
- 09:58 — `feat/mercadorias` recebeu a base da Sessão A via `main` (`5a552c6`).
- 09:57 — PR #3 aberto para `main`.
- 09:44 — Testes T8 aprovados e revertidos; resultados registados no commit `48d32ae`.
- 09:41 — Telas, lógica e tipos em `app/mercadorias` e `features/mercadorias` (`526c99c`).
- 00:20 — Migração guardada em `supabase/migrations/0100_mercadorias.sql` (`4a5f37f`); relatório de segurança com quatro avisos 0029, dois da A e dois da B, sem erros críticos.
- 00:05 — Migração aplicada no Supabase: `produtos`, `stock_armazem`, `entradas_stock`, vista `produtos_venda` e funções de entrada, gestão e validação de unidade.
- 00:00 — Documento criado (`f83d904`).

## Resultado dos testes (T8)
- `1,5 pcs` rejeitado; `1,5 kg` aceite; unidade inválida e custo nulo rejeitados.
- Loja: 10 + 5 = 15 pcs; Casa: 3 pcs separados. Custo atualizado para 110 Kz. Armazém registou mais 2 pcs na Loja (17 no total).
- Dono lê as quatro entradas da própria loja, mas não insere produtos nem altera stock diretamente.
- A segunda loja não lê produtos, vista, stock ou entradas da primeira, nem chama as funções de gestão ou entrada nessa loja. Produto de outra loja também foi rejeitado.
- Caixa lê a vista de venda, mas não lê `preco_custo`, não obtém linhas de `entradas_stock` e não executa gestão nem regista entradas. Dados de teste revertidos.

## Decisões e riscos
- `docs/CONTRATO.md` não foi alterado. A rota pública segue a Sessão A: `/mercadorias`. Colunas auxiliares: `produtos.criado_em`, `entradas_stock.criado_em` e `entradas_stock.criado_por`.
- Custo e margem são por unidade. Cada entrada atualiza custo, preço e validade do produto e soma stock apenas no armazém escolhido.
- Funções de gestão e entrada são `SECURITY DEFINER` com verificação do papel e execução vedada a anónimos. Os avisos 0029 referem-se à execução autenticada intencional.
- A pré-visualização teve aviso de SWC sem bloquear o build. A Sessão A recomendou rodar a chave secreta Supabase exposta anteriormente. Deploy de produção por verificar.

## Notas para a Sessão C
- Ler `public.produtos_venda`, filtrando por `loja_id` e, para disponibilidade num armazém, por `armazem_id` e `quantidade > 0`. A vista não inclui custo. Produtos sem registo de stock aparecem com armazém nulo e quantidade zero.
- As tabelas são `produtos`, `stock_armazem` e `entradas_stock`. Dono e Armazém podem ler custo por `listar_mercadorias_gestao(p_loja)`; Caixa não recebe `preco_custo` nem linhas de `entradas_stock`.
- `confirmar_venda` deve ler e guardar o custo internamente, sem o devolver ao Caixa. O stock é alterado por `registar_entrada_stock` ou pela função de confirmação de venda, não por escrita direta do cliente. O trigger `validar_quantidade_unidade` aplica a regra de inteiros para `pcs` em entradas e stock.

## Próximo passo
Verificar o deploy de produção e seguir com a Sessão C. Ordem de merge: A → B cumprida; C a seguir.
