# Proposta M: filtro de periodos dos Relatorios

Estado: proposta com decisoes do Dono registadas em 2026-12-23. Nada foi aplicado em producao. `docs/CONTRATO.md` ainda nao foi alterado (PR proprio autorizado).

## Objetivo

Substituir os botoes Dia, Semana e Mes por dois seletores lado a lado, decisao do Dono em 2026-12-23:
- Primeiro: unidade (Dia, Mes, Ano).
- Segundo: os dias, meses ou anos que o Dono quer ver (escolha de um ou varios). Funciona como filtro: a Visao e os dois graficos mostram so a selecao.

## Porque e preciso SQL

`relatorio_serie` so aceita 'dia', 'semana' e 'mes' do periodo corrente. Nao ha ano nem datas passadas. A proposta acrescenta duas funcoes so de leitura, em `docs/propostas/M-relatorio_filtro.sql`:
- `relatorio_filtro(p_loja, p_unidade, p_datas, p_agora)`: devolve (ordem, rotulo, inicio, vendas, lucro, despesas).
- `relatorio_inicio(p_loja)`: primeira data com atividade, para o segundo seletor so oferecer periodos desde ai ate hoje.

Todas: so o Dono, SECURITY DEFINER, `search_path` vazio, execute revogado a anon, fuso Africa/Luanda, mesmas regras de lucro de `relatorio_mes` (Lucro = Venda - Custo - Despesas; itens sem custo ficam fora do lucro). Sem tabelas novas, sem escrita, sem alterar funcoes existentes.

## Comportamento

| Selecao | Pontos dos graficos |
|---|---|
| Varios periodos | Um ponto por periodo (DD/MM, Mmm/AA ou AAAA) |
| Um dia | 8 blocos de 3 horas |
| Um mes | Sem1 a Sem4 |
| Um ano | 12 meses |

Os totais da Visao somam os pontos. Periodos futuros devolvem NULL e aparecem como Sem dados, nunca como zero. Limites por pedido: 31 dias, 24 meses ou 10 anos.

## Decisoes do Dono (2026-12-23)

1. **Migracao: opcao A.** Faixa 1200 em diante, a seguir a 1100-1199 reservada a Sessao H. Intervalos ja usados: 0001-0700, 0800-0804, k_0900-k_0903, 1000-1005. O numero exato confirma-se contra `supabase/migrations` antes de aplicar.
2. **Contrato: opcao A.** Atualizar ja a secao da Sessao K (Dia, Semana e Mes passam a filtro de unidade e periodos), num PR proprio, sem merge sem ordem do Dono.
3. **Semana: opcao A.** O filtro nao tem Semana: unidades Dia, Mes e Ano. As funcoes `relatorio_semanas`, `relatorio_dia` e `relatorio_serie` ficam em uso ate a interface mudar; depois podem ser retiradas noutra proposta.
4. **Selecao inicial: opcao A.** Mes, com o mes corrente selecionado.

## Validacao antes de qualquer aplicacao

So em base de teste, sem dados de teste em producao: somas coincidem com `relatorio_mes` e `relatorio_dia`; meses futuros em NULL; erro para Caixa, Armazem, sem sessao e loja alheia; erros 22023 para entradas invalidas. Depois, validacao no telemovel dos dois seletores e dos graficos.

## Interface (so depois da aprovacao do SQL)

- `features/relatorios/periodo.tsx`: dois seletores lado a lado, altura minima de 48 px, sem Calcular. Segundo seletor com varias escolhas e resumo da selecao.
- `features/relatorios/dados.ts`: leitura das duas funcoes, devolvendo null se falharem, sem inventar valores.
- Troca da selecao com pedido ao servidor e estado de carregamento visivel; falha mostra mensagem com Tentar novamente.

## Reversao

Do SQL: `drop function` das duas funcoes (nao ha dados). Da interface: reverter o squash do PR.
