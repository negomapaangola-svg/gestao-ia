# Sessão K — Dashboard e Relatórios

Estado: concluída em 2026-12-20, às 20:43 WAT, por confirmação do Dono. O Dono confirmou que verificou o Dashboard e os Relatórios no domínio público e que está tudo confirmado. Não foram indicados papéis, larguras, cenários individuais ou capturas para essa verificação.

## Entrega
- Opção B integrada na main pelo PR #25 (e54d965ea0d8ec621e3b6e78bf146259676eea1d). Deploy de produção READY confirmado na Vercel e associado a gestao-ia-seven.vercel.app. O registo pós-merge foi atualizado no commit ba24ccf.
- Valores em Kz na cor do texto. Cartões de lucro neutros, com barra lateral de 4 px, palavra e ícone: teal e seta para cima para Lucro; alerta e seta para baixo para Prejuízo, com sinal menos no valor; cinzento e traço para Sem lucro. Sem amarelo.
- Vendas e Despesas sem marcadores coloridos. Lucro em linha cheia teal e Vendas em linha tracejada na cor do texto, com legenda. Barras de Despesas cinzentas. Top Produtos inalterado. Aviso de vendas sem custo em cartão neutro com ícone.
- Paleta geral e regra do lucro atualizadas no contrato no mesmo PR, com aprovação do Dono. Sem alterações a cálculos, permissões, períodos, dados ou migrações.

## Validação e limites do registo
- O Dono aprovou os testes manuais no preview 0d09406 às 19:09 WAT e confirmou os ecrãs publicados às 20:43 WAT. O build do preview e o deploy de produção ficaram READY.
- A confirmação em produção não é um resultado de CI. Não há resultados registados de tsc, lint, testes automatizados, capturas antes/depois, comparação com dashboard_resumo e relatorio_serie, verificação escrita das sete leis de UX ou ensaio dos três estados com dados fictícios. Não foram criados dados de teste em produção.

## Histórico e reversão
- PRs #16, #20, #23 e #21 integrados antes do #25. PR #24 fechado sem merge, substituído pelo #25. PR #22 não foi alterado.
- Migrações k_0900 a k_0903 confirmadas no Supabase, conforme K-migracoes-aplicadas.md. As propostas K-0900, K-0901 e K-0903 permanecem em docs/propostas/ por decisão do Dono. O Lucro de Hoje continua a descontar despesas (k_0902).
- Reverter e54d965 repõe a política anterior sem alterar a base de dados.
