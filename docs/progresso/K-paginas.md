# Sessao K - Organizar Dashboard e Relatorios

Branch: feat/k-paginas-dashboard-relatorios (PR #16, integrado na main em 8365410, 2026-12-20).
Estado: integrada em producao (migracoes k_0900 a k_0903 aplicadas com aprovacao do Dono). Validacao completa no browser e testes automatizados ainda por confirmar (ver Pendente).

## Feito
- Componente VerMais (client): seta que roda, Ver mais/Ver menos, recolhido por defeito, conteudo ja carregado no servidor, area tocavel min-h-12.
- Dashboard: Hoje (Lucro de Hoje grande e centrado, agora com despesas descontadas para o Dono; Vendas de Hoje e Caixa lado a lado), Ver mais, + Nova Venda. Ver mais: Caixa e Clientes (badge neutro Aberto/Fechado), Alertas (2 mais urgentes), Visao do Mes, Top 3 com barras, Abrir Relatorios (so Dono). Caixa nao recebe Lucro, Visao do Mes nem Top. Armazem so ve Alertas.
- Relatorios: titulo + badge So Dono, aviso de vendas sem custo, seletor Dia/Semana/Mes, Visao do periodo com formula, graficos Vendas vs Lucro e Despesas que acompanham o periodo, Top 3, Ver mais (Caixa e Clientes, Alertas).
- Graficos: Dia = 8 blocos de 3 horas; Semana = um ponto por dia; Mes = Sem1..Sem4. Blocos futuros ficam vazios, sem zeros. Toque mostra cartao com titulo e valores.
- Cores por metrica: Vendas verde, Lucro cor do texto, Despesas vermelho; marcadores nas Visoes e em Vendas de Hoje; Top Produtos na cor do texto. Cartoes de lucro com fundo/borda verde, vermelho ou amarelo conforme o sinal. Regras no CONTRATO.md.
- Esqueletos via Suspense; vazio tratado; erro pelo app/error.tsx.
- alertaUrgente: validade a 7 dias ou menos usa cor de alerta. Alertas clicaveis para Dono e Armazem.
- Teste apresentacao.test.ts atualizado.

## Migracoes (todas so de leitura, aprovadas e aplicadas)
| Migracao | Funcao | Data |
|---|---|---|
| k_0900 | relatorio_semanas | 2026-12-19 |
| k_0901 | relatorio_dia | 2026-12-20 |
| k_0902 | dashboard_resumo (Lucro de Hoje desconta despesas) | 2026-12-20 |
| k_0903 | relatorio_serie | 2026-12-20 |

## Pendente
1. Validacao no browser a 390 e 1440 px com os 3 papeis (Dono, Caixa, Armazem), capturas antes/depois e comparacao dos totais com a base (Sem1..Sem4 somam o mes; Dia coincide com Lucro de Hoje).
2. tsc, lint, build e testes automatizados da Sessao K.
3. Verificacao do dominio publico apos o deploy da main.
4. Mover docs/propostas/K-0903_relatorio_serie.sql e as outras propostas K para o historico de aplicadas.

## Notas
- Os componentes Icon e BrandMark nao existem com esses nomes; usado lucide-react (como a navegacao) e CabecalhoMarca no layout.
- Pagamentos de Clientes nos Relatorios: valor do mes quando disponivel, senao de hoje.
- Semana = bloco do mes que contem hoje (Sem1 dias 1-7, ..., Sem4 dia 22 ao fim).
- O verde significa Vendas e tambem lucro positivo no fundo do cartao; se confundir, rever.

## Leis de UX (verificacao por leitura do codigo; confirmar no browser)
| Lei | Dashboard | Relatorios |
|---|---|---|
| Hick | Cumpre: 3 numeros + 1 acao, resto em Ver mais | Cumpre |
| Fitts | Cumpre: Nova Venda existente; Ver mais min-h-12 | Cumpre: Dia/Semana/Mes e Ver mais min-h-12 |
| Jakob | Cumpre: seta ChevronDown que roda | Cumpre |
| Miller | Cumpre: 4 blocos + acao, max 3 linhas por secao | Cumpre |
| Proximidade | Cumpre: rotulo e valor na mesma linha | Cumpre: formula sob as linhas |
| Doherty | Cumpre: dados com o ecra; esqueletos | Cumpre: troca de periodo e graficos em estado local |
| Estetica | Cumpre: sem emojis nem boas-vindas | Cumpre |
