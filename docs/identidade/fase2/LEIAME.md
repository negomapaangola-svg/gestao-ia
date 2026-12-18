# Gestão IA — Identidade visual Fase 2

## Conteúdo
- \`design/components/fase2/components.tsx\`: botões, campos, indicadores, Dashboard, vendas, pagamentos, fiados, fecho de caixa, listas, etiquetas e teclado numérico.
- \`design/components/fase2/Icon.tsx\`: componentes React \`Icon\` e \`IconButton\`, ligados ao sprite SVG da Fase 1, com \`currentColor\` e nome acessível para acções só com ícone.
- \`design/components/fase2/components.css\`: estilos responsivos que importam os tokens de \`design/tokens/tokens.css\` sem redefinir cores.
- \`design/components/fase2/index.ts\`: exportações públicas.
- \`docs/identidade/fase2/preview.html\`: demonstração autónoma, com CSS e JavaScript locais.
- \`docs/identidade/fase2/VALIDACAO.md\`: evidências e limitações dos testes executados.

## Base visual
Commit da Fase 1 utilizado: \`8beda1c4f900b9013796ba133bd7a75fefeee880\` (branch \`identidade/fase1\`, PR #12 aberto).

Mantém Teal como acção; todos os valores monetários usam a cor de texto. Não se usa Gold nem Emerald nos fluxos operacionais. Alerta só aparece em estados de falta/erro/atraso. O CSS dos componentes importa os tokens da Fase 1.

## Componentes
- Botões principal, secundário, textual e destrutivo, com foco, pressão, desactivado e carregamento; acção fixa inferior (\`BottomAction\`) e botão só com ícone (\`IconButton\`).
- Campos tipados: \`TextField\`, \`MoneyField\`, \`SearchField\`, \`SelectField\`, \`DateField\`, \`ToggleField\`, \`CheckboxField\` e \`RadioGroup\`.
- Cartões numéricos e resumo de Dashboard com três indicadores e uma acção.
- Linha de produto, selector de quantidade, selector de pagamento, pagamento dividido e teclado numérico.
- Resumo de dívida e fecho de caixa com diferença calculada enquanto se escreve.
- Linhas de cliente/produto/movimento e seis etiquetas de estado.

## Decisões
A demonstração usa dados fictícios e não contém chamadas de rede ou Supabase. Dívida de 12.000 Kz com 5.000 Kz pagos resulta em 7.000 Kz em falta. O fecho compara o valor contado com o sistema e classifica falta, excesso ou diferença zero sem botão de cálculo.

A pré-visualização usa fontes de sistema como fallback para abrir sem Internet; a aplicação pode carregar Sora e Inter via Google Fonts. Os componentes React requerem React 18+ e TypeScript; não foram adicionadas dependências npm. A folha de estilos importa \`design/tokens/tokens.css\`; o \`Icon\` utiliza \`design/icons/sprite.svg\` da Fase 1. O ZIP inclui cópias mínimas desses dois recursos para uso isolado.

## Nota de execução do browser
A tentativa de abrir o ficheiro no Chromium do ambiente de execução foi bloqueada pelo próprio ambiente (\`ERR_BLOCKED_BY_ADMINISTRATOR\`), tanto por \`file://\` como por \`localhost\`. Por isso, não se declara validação visual em browser concluída. O HTML foi analisado estruturalmente, os ficheiros TSX passaram a transpilação sintáctica TypeScript e uma simulação DOM local confirmou a diferença do caixa (falta, excesso e zero), o selector de quantidade, a selecção de pagamento e as 12 teclas. Falta executar a renderização visual real em browser a 390 px e 1440 px, testar foco real e recolher capturas; essa parte permanece bloqueada pela política do ambiente.