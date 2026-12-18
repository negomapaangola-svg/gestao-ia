# Evidências de validação — Fase 2

## Verificações concluídas
- HTML analisado pelo parser: estrutura sem IDs duplicados.
- \`Icon.tsx\`, \`components.tsx\` e \`index.ts\` passaram a transpilação sintáctica TypeScript/TSX.
- Simulação local do JavaScript do preview: caixa com sistema 50.000 Kz — contado 47.000 Kz produz falta de 3.000 Kz; contado 52.000 Kz produz excesso de 2.000 Kz; contado 50.000 Kz produz diferença zero.
- A simulação também confirmou incremento de quantidade, selecção de TPA e criação das 12 teclas numéricas.
- Dívida demonstrativa: 12.000 Kz − 5.000 Kz = 7.000 Kz em falta (42% pago).
- Pagamento dividido: total 12.000 Kz; dinheiro 10.000 Kz + TPA 5.000 Kz = 3.000 Kz de troco.
- ZIP inspeccionado: abaixo do limite de 2 MB; sem dependências npm, fontes ou imagens raster.

## Verificação bloqueada
O Chromium do ambiente recusou abrir tanto \`file://\` como \`http://127.0.0.1\` com \`ERR_BLOCKED_BY_ADMINISTRATOR\`. Assim, não foi possível observar renderização em browser, confirmar o layout a 390 px e 1440 px, testar foco real com teclado nem recolher capturas. Não se declara esses testes como concluídos. A revisão visual final requer abrir \`preview.html\` num browser sem esta restrição.

## Limites
Nenhuma chamada ao Supabase, nenhum dado real, nenhuma alteração da aplicação e nenhuma publicação foram realizadas.