# Sessao K - Organizar Dashboard e Relatorios

Branch da politica de cor: feat/k-cor-lucro-opcao-b (parte da main 601a3a86d381f7e0373a6104dfa0e072d9e45a2d, confirmada a 2026-12-20). Sessao K anterior: PR #16 (8365410) e PR #20 (8018211) integrados; PR #23 integrado (9c80cef); PR #21 integrado (601a3a8). PR #24 aberto (aceita o amarelo): substituido por este trabalho.
Estado: opcao B escrita e enviada; NAO validada (sem tsc, lint, build, testes nem browser neste ambiente; a Vercel nao criou preview desta branch).

## Decisao do Dono (2026-12-20): politica de cor do lucro, opcao B
- Todo o valor em Kz na cor do texto.
- Cartao de lucro branco com borda neutra e barra lateral de 4 px: teal com seta para cima e Lucro; alerta com seta para baixo, Prejuizo e sinal menos; cinzento com traco e Sem lucro.
- Sem amarelo. Vendas e Despesas sem cor nem marcador.
- Grafico Vendas vs Lucro: Lucro linha cheia teal, Vendas tracejada na cor do texto, legenda abaixo. Despesas em barras cinzentas. Top Produtos inalterado.
- Aviso de vendas sem custo: cartao neutro com icone.
- A paleta geral e a regra de cor do lucro entram no mesmo PR (decisao do Dono). Aprovacao do conteudo dada; a aprovacao do merge continua por dar.

## Avaliacao manual ja feita pelo Dono (nao e validacao da opcao B)
O Dono viu previews anteriores da Sessao K e pediu alteracoes (graficos que acompanham o periodo, cores por metrica), que foram aplicadas nos commits fc7045a e seguintes. O registo das conversas nao descreve cenarios nem resultados detalhados desta avaliacao; nada mais e afirmado aqui. Esta avaliacao nao cobre a politica da opcao B.

## Validacao especifica da opcao B
Nenhuma feita. Pendente: tsc, lint, build, testes; 390 e 1440 px com Dono, Caixa e Armazem; tres estados de lucro com dados ficticios em ambiente de teste; leitura sem depender da cor e escala de cinza; permissoes; comparacao dos numeros com dashboard_resumo e relatorio_serie; 7 leis de UX com evidencia; capturas antes/depois.

## Feito (Sessao K)
- VerMais, Dashboard e Relatorios com Ver mais, esqueletos, estados vazios, alertas clicaveis para Dono e Armazem.
- Relatorios com Dia, Semana e Mes; Visao e graficos acompanham o periodo (migracoes k_0900 a k_0903, ver K-migracoes-aplicadas.md).
- Lucro de Hoje do Dono desconta despesas (k_0902).
- Opcao B: BarraLucro e SinalLucro (features/relatorios/cartao-lucro.tsx), estadoLucro, barraLucro, iconeLucro em apresentacao.ts; Amostra de legenda em metricas.tsx; graficos, periodo, Dashboard e Relatorios atualizados. fundoLucro mantida a devolver vazio por compatibilidade.
- Testes atualizados: apresentacao.test.ts (barra, icone e palavra dos 3 estados; sem amarelo) e e2e 04 (sem CA8A04).
- Contrato: paleta geral alinhada com os tokens de tailwind.config.ts, com a lista de usos permitidos do alerta; regra do lucro da opcao B.

## Pendente
1. Build, tsc, lint e testes da branch.
2. Validacao descrita acima, com capturas antes/depois.
3. Aprovacao explicita do Dono para o merge; depois, confirmar o commit servido pelo dominio e verificar os ecras sem criar dados de teste em producao. Producao esta em 9c80cef, atras da main.
4. Fechar o PR #24 sem merge, com confirmacao operacional.
5. Arquivar as propostas SQL ja aplicadas (K-0900, K-0901, K-0903), com aprovacao.

## Plano de reversao
A alteracao e so de apresentacao e documentacao: reverter o commit de merge repoe a politica anterior sem tocar na base de dados.

## Notas
- Os componentes Icon e BrandMark nao existem com esses nomes; usado lucide-react (como a navegacao) e CabecalhoMarca no layout.
- Pagamentos de Clientes nos Relatorios: valor do mes quando disponivel, senao de hoje.
- Semana = bloco do mes que contem hoje (Sem1 dias 1-7, ..., Sem4 dia 22 ao fim).
