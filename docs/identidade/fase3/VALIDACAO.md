# Validação — Fase 3

## Verificações executadas
- 6 páginas HTML (preview + 5 maquetas): estrutura HTML, idioma pt-AO e abertura autónoma verificados por análise estática.
- ZIP: teste CRC concluído sem erros; 18 ficheiros; 13.560 bytes (abaixo de 2 MB).
- Cálculos aritméticos de referência: dívida 12.000 − 5.000 = 7.000 Kz; caixa contado 47.000 vs sistema 50.000 = falta de 3.000 Kz; 52.000 = excesso de 2.000 Kz; 50.000 = diferença zero.
- Inspecção estática confirmou que as páginas HTML não fazem fetch nem importam cliente Supabase.

## Não validado visualmente
O browser do ambiente não está disponível para esta execução. Não foi possível abrir o preview a 390 px e 1440 px, testar foco real com teclado, verificar foco preso/retorno nos diálogos nem produzir capturas de ecrã. A implementação inclui os handlers e atributos de acessibilidade, mas esses testes reais permanecem pendentes.

Não declarar a validação visual/acessibilidade como concluída até executar estes testes num browser.
