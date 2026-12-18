# Validação — Fase 3 (correcções PR #14)

## Verificações estáticas executadas
- O IconName de design/components/fase2/Icon.tsx contém os nomes usados na Fase 3: dashboard, vendas, mercadorias, clientes, caixa, relatorios, definicoes, adicionar, fechar, voltar, ver-mais, dinheiro, fiado, troco, sucesso, alerta, erro e saida. Todos estes símbolos também existem em design/icons/sprite.svg.
- O CSS do componente mantém bottom: 20px no desktop e aplica bottom: calc(72px + env(safe-area-inset-bottom)) até 760px.
- Preview e maquetas aplicam o mesmo afastamento do toast até 620px e mantêm bottom: 20px no desktop.
- As cinco maquetas importam maquetas/tokens.css; o preview importa maquetas/tokens.css. Comentários no topo identificam design/tokens/tokens.css como fonte de referência.
- Caminhos relativos dos SVG revistos: as maquetas usam ../../../../design/icons/sprite.svg; o preview usa ../../../design/icons/sprite.svg; os ficheiros de destino existem no ZIP.
- ZIP reconstruído: 20 ficheiros, 19.246 bytes, CRC OK; inclui design/tokens/tokens.css, design/components/fase2/Icon.tsx, design/icons/sprite.svg e maquetas/tokens.css.
- Dono: Dashboard, Vendas, Caixa, Clientes como quatro primeiros itens; matriz e documentação actualizadas.
- INTEGRACAO.md documenta margin-left: 240px no desktop e referencia index.ts.
- Inspecção estática confirmou que as páginas HTML não fazem fetch nem importam cliente Supabase.
- Cálculos aritméticos: dívida 12.000 − 5.000 = 7.000 Kz; falta de caixa 50.000 − 47.000 = 3.000 Kz; excesso com 52.000 = 2.000 Kz; diferença zero com 50.000.

## Continua por validar visualmente
Não foi executado browser visual nesta revisão. Permanecem por validar a 390 px e 1440 px: disposição real dos componentes, ausência de sobreposição do toast com a navegação e safe area, carregamento visual dos ícones SVG, foco por teclado, contenção e retorno de foco nos diálogos e capturas de ecrã.

A validação visual/acessibilidade não está concluída. Não declarar estes testes como aprovados até os executar num browser real.