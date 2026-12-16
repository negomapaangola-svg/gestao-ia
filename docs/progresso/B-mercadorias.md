# Progresso - Sessao B (Mercadorias)

## Estado geral
20% - Fase: base de dados. Migracao 0100 aplicada e guardada. Faltam advisors, telas, tipos, testes, deploy e PR.

## Checklist
- [x] T1 Documento de progresso (2026-12-17 00:00 WAT)
- [ ] T2 Migracoes 0100-0199 (aplicada 2026-12-17 00:05 WAT; falta advisors)
- [ ] T3 Tela 1 Lista
- [ ] T4 Tela 2 Entrada
- [ ] T5 Tela 3 Confirmar
- [ ] T6 Vista/funcao para Sessao C
- [ ] T7 Tipos TypeScript
- [ ] T8 Testes
- [ ] T9 Deploy
- [ ] T10 Pull request

## Registo
- 2026-12-17 00:12 - Migracao 0100_mercadorias guardada em supabase/migrations/0100_mercadorias.sql (ja aplicada no Supabase as 00:05). Tabelas: produtos, stock_armazem, entradas_stock. Vista: produtos_venda. Funcoes: registar_entrada_stock, listar_mercadorias_gestao, validar_quantidade_unidade.
- 2026-12-17 00:00 - Criado este documento.

## Decisoes
- Caixa nao ve custo: permissao SELECT por coluna em produtos (sem preco_custo) para o papel authenticated; Dono e Armazem leem custo pela funcao listar_mercadorias_gestao(p_loja), que valida o papel. entradas_stock so e legivel por Dono e Armazem.
- Nenhuma escrita direta nas tabelas: so via registar_entrada_stock (e confirmar_venda da Sessao C).
- Funcoes SECURITY DEFINER com search_path fixo e verificacao de papel; execucao revogada a anon.
- Contrato: adicionadas colunas auxiliares produtos.criado_em e entradas_stock.criado_em/criado_por (pedidas no enunciado); sem outras alteracoes.

## Bloqueios e riscos
- Sessao A: tabelas e funcoes e_membro()/papel_na_loja() ja existem. docs/progresso/A-fundacao.md ainda nao existe em feat/fundacao; /components/ui por verificar.
- Cada escrita via conector exige confirmacao do utilizador.

## Notas para a Sessao C
- Listar produtos para venda: select * from public.produtos_venda where loja_id = :loja (uma linha por produto e armazem; colunas id, loja_id, nome, unidade, preco_venda, validade, ativo, armazem_id, quantidade). Nao tem custo.
- O Caixa nao consegue ler preco_custo nem entradas_stock. Para custo_unitario em confirmar_venda, ler produtos.preco_custo dentro da funcao SECURITY DEFINER.
- Stock so muda por registar_entrada_stock e confirmar_venda (esta tera de ser SECURITY DEFINER, pois nao ha permissao de escrita direta em stock_armazem).

## Proximo passo
- Correr get_advisors/get_issues; depois telas T3-T5.
