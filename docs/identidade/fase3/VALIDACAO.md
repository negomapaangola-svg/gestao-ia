# Validação — Fase 3

## Verificações estáticas e do pacote
- ZIP autónomo inspeccionado: 16.980 bytes (menos de 2 MB), sem node_modules, fontes ou imagens pesadas.
- unzip -t: todos os ficheiros do arquivo passaram a verificação de integridade.
- Preview HTML analisado: 19 IDs, sem duplicados; JavaScript passou node --check.
- ZIP inclui preview.html, cinco maquetas HTML autónomas, componentes de demonstração, tokens mínimos, sprite SVG e documentação.
- Cálculos demonstrativos: dívida 12.000 − 5.000 = 7.000 Kz; caixa 50.000 − 47.000 = 3.000 Kz em falta.
- Matriz de papel: Dono (7 módulos), Caixa (4 módulos, sem Relatórios e sem indicador Lucro), Armazém (Mercadorias apenas).

## Validação real no browser — bloqueada
Tentativa com Chromium headless local, a 390 px, terminou por timeout (código 124). O processo emitiu erros de ligação D-Bus (Failed to connect to socket /run/oai/bus e org.freedesktop.DBus: NameHasOwner) e não gerou captura. A tentativa de leitura DOM via Chromium também terminou em timeout. Portanto, não foram validados visualmente os layouts a 390 px/1440 px, foco real com teclado, comportamento visual das janelas nem capturas. Não declarar esta fase visualmente validada até abrir o preview num browser funcional.

## Limites
Sem alteração da aplicação, produção ou Supabase. Sem merge. O ZIP é um pacote leve autónomo; o repositório contém os componentes TSX/CSS e as maquetas descompactadas.
