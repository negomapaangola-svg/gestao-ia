# Sessao K - Organizar Dashboard e Relatorios

Branch: feat/k-paginas-dashboard-relatorios. Base: main em afc423f37fc7f60d555162e9c455e04973304454.
Estado: codigo escrito e enviado; NAO validado (sem tsc, lint, build, testes nem browser neste ambiente).

## Feito
- Componente VerMais (client): seta que roda, Ver mais/Ver menos, recolhido por defeito, conteudo ja carregado no servidor, area tocavel min-h-12.
- Dashboard: Hoje (Lucro de Hoje grande e centrado; Vendas de Hoje e Caixa lado a lado), Ver mais, + Nova Venda. Ver mais: Caixa e Clientes (badge neutro Aberto/Fechado), Alertas (2 mais urgentes), Visao do Mes, Top 3 com barras, Abrir Relatorios (so Dono). Caixa nao recebe Lucro, Visao do Mes nem Top (omitidos). Armazem so ve Alertas.
- Relatorios: titulo + badge So Dono, aviso de vendas sem custo (so se existirem), seletor Semana/Mes, Visao do Mes com formula, graficos Vendas vs Lucro (cheio/tracejado + legenda) e Despesas, Top 3, Ver mais (Caixa e Clientes, Alertas).
- Esqueletos via Suspense em ambas as paginas; vazio tratado; erro pelo app/error.tsx.
- alertaUrgente: validade passa a usar cor de alerta a 7 dias ou menos (antes so vencido). Novo maisUrgentes.
- Teste apresentacao.test.ts: classeLucro ja devolvia text-carvao desde a Sessao J mas o teste ainda esperava verde/vermelho; atualizado.

## Bloqueios
1. Dados semanais: relatorio_mes so devolve o total do mes. Proposta em docs/propostas/K-0900_relatorio_semanas.sql, NAO aplicada. Precisa de aprovacao explicita do Dono. Ate la, os graficos mostram "Dados semanais ainda nao disponiveis" e o botao Semana fica desativado.
2. Validacao pendente: tsc, lint, build, testes, browser 390/1440 px com 3 papeis, comparacao com a base, capturas antes/depois.
3. Merge e verificacao do dominio publico: aguardam aprovacao.

## Notas
- Os componentes Icon e BrandMark nao existem com esses nomes; usado lucide-react (como a navegacao) e CabecalhoMarca no layout.
- Pagamentos de Clientes nos Relatorios: valor do mes quando disponivel, senao de hoje.
- Semana = bloco do mes que contem hoje (Sem1 dias 1-7, ..., Sem4 dia 22 ao fim).

## Leis de UX (verificacao por leitura do codigo; confirmar no browser)
| Lei | Dashboard | Relatorios |
|---|---|---|
| Hick | Cumpre: 3 numeros + 1 acao, resto em Ver mais, sem atalhos novos | Cumpre |
| Fitts | Cumpre: botao Nova Venda existente; Ver mais min-h-12 | Cumpre: Semana/Mes e Ver mais min-h-12 |
| Jakob | Cumpre: seta ChevronDown que roda, navegacao existente | Cumpre |
| Miller | Cumpre: 4 blocos + acao, max 3 linhas por secao | Cumpre: 6 blocos |
| Proximidade | Cumpre: rotulo e valor na mesma linha, barra colada ao produto | Cumpre: formula sob as linhas |
| Doherty | Cumpre: dados carregados com o ecra; esqueletos | Cumpre: troca Semana/Mes em estado local |
| Estetica | Cumpre: sem emojis nem boas-vindas | Cumpre |
