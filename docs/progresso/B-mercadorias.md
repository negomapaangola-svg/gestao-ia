# Progresso - Sessao B (Mercadorias)

## Estado geral
70% - Fase: base de dados e telas feitas, testes SQL aprovados. Falta: PR, base da A na main e preview READY (T9).

## Checklist
- [x] T1 Documento de progresso (2026-12-17 00:00 WAT)
- [x] T2 Migracao 0100 aplicada e guardada; get_issues sem erros, so avisos 0029 intencionais (2026-12-17 00:20 WAT)
- [x] T3 Tela 1 Lista /mercadorias escrita (2026-12-17 09:41 WAT). Por compilar: falta a base da A
- [x] T4 Tela 2 Entrada /mercadorias/entrada escrita (2026-12-17 09:41 WAT). Por compilar
- [x] T5 Tela 3 Confirmar (passo 2 do mesmo formulario) escrita (2026-12-17 09:41 WAT). Por compilar
- [x] T6 Vista produtos_venda e funcao listar_mercadorias_gestao (2026-12-17 00:05 WAT); notas abaixo
- [x] T7 Tipos em features/mercadorias/tipos.ts (2026-12-17 09:41 WAT)
- [x] T8 Testes SQL aprovados, em transacao revertida (2026-12-17 09:44 WAT)
- [ ] T9 Deploy (depende da base da A na main)
- [ ] T10 Pull request

## Registo
- 2026-12-17 09:45 - Testes T8 aprovados (ver abaixo). Nenhum dado de teste ficou na base: o bloco terminou com erro propositado que reverte tudo.
- 2026-12-17 09:41 - Telas, acao de servidor, dados e tipos (commit 526c99c). Ficheiros: app/mercadorias/page.tsx, app/mercadorias/entrada/page.tsx, features/mercadorias/{tipos,util,dados,acoes}.ts, lista-mercadorias.tsx, entrada-form.tsx.
- 2026-12-17 00:20 - Migracao 0100 guardada em supabase/migrations/0100_mercadorias.sql (commit 4a5f37f). get_issues: 4 avisos 0029, 2 meus e intencionais.
- 2026-12-17 00:05 - Migracao 0100_mercadorias aplicada no Supabase.
- 2026-12-17 00:00 - Criado este documento (commit f83d904).

## Resultado dos testes (T8)
- Unidades: pcs 1.5 rejeitado (23514); kg 1.5 aceite; unidade invalida rejeitada; custo nulo rejeitado (23502).
- Soma de stock: entradas de 10 e 5 pcs no armazem Loja somam 15; 3 na Casa ficam separadas; custo do produto atualizado para o da ultima entrada (110).
- Escrita direta: dono nao atualiza stock_armazem nem insere em produtos (42501).
- Isolamento entre 2 lojas: o dono da loja 2 ve 0 linhas em produtos, produtos_venda, stock_armazem e entradas_stock da loja 1; nao chama listar_mercadorias_gestao nem registar_entrada_stock na loja 1 (42501); nao usa produto de outra loja (22023).
- Caixa: ve produtos_venda (3 linhas); nao le preco_custo nem faz select * em produtos (42501); ve 0 linhas em entradas_stock; sem acesso a gestao nem a registar entrada (42501).
- Armazem: ve a gestao (3 linhas) e regista entrada; stock final 17.
- Dono ve as 4 entradas da sua loja.

## Decisoes
- Rota /mercadorias (e nao /app/mercadorias), conforme a base da A. Contrato nao alterado.
- Caixa nao ve custo: SELECT por coluna em produtos sem preco_custo; Dono e Armazem leem custo pela funcao listar_mercadorias_gestao(p_loja), que valida o papel. entradas_stock so e legivel por Dono e Armazem.
- Nenhuma escrita direta nas tabelas: so via registar_entrada_stock (e confirmar_venda da Sessao C).
- Funcoes SECURITY DEFINER com search_path fixo e verificacao de papel; execucao revogada a anon.
- Colunas auxiliares fora do contrato: produtos.criado_em, entradas_stock.criado_em e criado_por (o enunciado pede criado_em/criado_por).
- Tipos: ficheiro proprio com so as minhas tabelas, em vez do ficheiro gerado completo (inclui tabelas da C). O gerado (generate_typescript_types) foi verificado e bate certo.
- Custo guardado por unidade (produtos.preco_custo e entradas_stock.custo). A margem e preco de venda menos custo, por unidade.
- Cada entrada atualiza custo, preco de venda e validade do produto (ultimo valor), como pedido.
- Base da A nao copiada: a feat/fundacao ainda muda. Plano: apos o merge da A, atualizar a branch com a main (update_pull_request_branch) e verificar o preview.

## Bloqueios e riscos
- Sessao A: PR #2 aberto; login em preview ainda por confirmar. Sem a base na minha branch nao ha build nem deploy (T9).
- Codigo das telas nao compilado nem testado no browser; depende de @/components/ui (Button, Badge, Input), @/lib/sessao, @/lib/supabase/server, @/lib/format, @/lib/utils e @/lib/modulos.
- Cada escrita via conector exige confirmacao do utilizador.

## Notas para a Sessao C
- Listar produtos para venda: select id, nome, unidade, preco_venda, validade, armazem_id, quantidade from public.produtos_venda where loja_id = :loja (uma linha por produto e armazem; produtos sem stock vem com armazem_id nulo e quantidade 0). Nao tem custo.
- O Caixa nao consegue ler preco_custo nem entradas_stock. Para custo_unitario em confirmar_venda, ler produtos.preco_custo dentro da funcao SECURITY DEFINER.
- Stock so muda por registar_entrada_stock e confirmar_venda (esta tem de ser SECURITY DEFINER: nao ha escrita direta em stock_armazem).
- Quantidade em pcs so aceita inteiros: o trigger validar_quantidade_unidade corre tambem em stock_armazem.

## Proximo passo
- Abrir o PR para a main, sem merge. Depois do merge da A: atualizar a branch com a main e verificar o preview READY.
