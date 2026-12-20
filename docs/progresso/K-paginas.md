# Sessao K - Organizar Dashboard e Relatorios

Branch da politica de cor: feat/k-cor-lucro-opcao-b (parte da main 601a3a86d381f7e0373a6104dfa0e072d9e45a2d). Sessao K anterior: PR #16 (8365410) e PR #20 (8018211) integrados.
Estado: opcao B escrita e enviada (commit c9c90a7); NAO validada (sem tsc, lint, build, testes nem browser neste ambiente; a Vercel ainda nao criou preview desta branch).

## Decisao do Dono (2026-12-20): politica de cor do lucro, opcao B
- Todo o valor em Kz na cor do texto.
- Cartao de lucro branco com borda neutra e barra lateral de 4 px: teal com seta para cima e Lucro; alerta com seta para baixo, Prejuizo e sinal menos; cinzento com traco e Sem lucro.
- Sem amarelo. Vendas e Despesas sem cor nem marcador.
- Grafico Vendas vs Lucro: Lucro linha cheia teal, Vendas tracejada na cor do texto, legenda abaixo. Despesas em barras cinzentas. Top Produtos inalterado.
- Aviso de vendas sem custo: cartao neutro com icone.
- Substitui a politica anterior (fundos verde, vermelho e amarelo; Vendas verde; Despesas vermelho). O PR #24 (aceitava o amarelo nos testes) fica substituido por este trabalho; proposta de fecho.

## Feito (Sessao K)
- Componente VerMais (client), Dashboard e Relatorios com Ver mais, esqueletos, estados vazios, alertas clicaveis para Dono e Armazem.
- Relatorios com Dia, Semana e Mes; Visao e graficos acompanham o periodo (migracoes k_0900 a k_0903, so leitura, aprovadas e aplicadas).
- Lucro de Hoje do Dono desconta despesas (k_0902).
- Opcao B: BarraLucro e SinalLucro (features/relatorios/cartao-lucro.tsx), estadoLucro, barraLucro, iconeLucro em apresentacao.ts; Amostra de legenda em metricas.tsx; graficos, periodo, Dashboard e Relatorios atualizados. fundoLucro mantida a devolver vazio por compatibilidade.
- Testes atualizados: apresentacao.test.ts (barra, icone e palavra dos 3 estados; sem amarelo) e e2e 04 (sem CA8A04).

## Migracoes (todas so de leitura, aprovadas e aplicadas)
| Migracao | Funcao | Data |
|---|---|---|
| k_0900 | relatorio_semanas | 2026-12-19 |
| k_0901 | relatorio_dia | 2026-12-20 |
| k_0902 | dashboard_resumo (Lucro de Hoje desconta despesas) | 2026-12-20 |
| k_0903 | relatorio_serie | 2026-12-20 |
A opcao B nao cria migracoes.

## Pendente (nao feito)
1. Build, tsc, lint e testes da branch.
2. Validacao no browser a 390 e 1440 px com Dono, Caixa e Armazem; 3 estados de lucro com dados ficticios em ambiente de teste; contraste e escala de cinza; capturas antes/depois.
3. Comparacao dos numeros com dashboard_resumo e relatorio_serie (devem coincidir com os de antes).
4. Verificacao escrita das 7 leis de UX com evidencia.
5. Aprovacao do Dono para o merge e verificacao do dominio publico (producao esta em 9c80cef, atras da main).
6. Mover as propostas SQL da Sessao K para o historico de aplicadas.

## Plano de reversao
A alteracao e so de apresentacao: reverter o commit de merge do PR repoe a politica anterior sem tocar na base de dados.

## Notas
- Os componentes Icon e BrandMark nao existem com esses nomes; usado lucide-react (como a navegacao) e CabecalhoMarca no layout.
- Pagamentos de Clientes nos Relatorios: valor do mes quando disponivel, senao de hoje.
- Semana = bloco do mes que contem hoje (Sem1 dias 1-7, ..., Sem4 dia 22 ao fim).
