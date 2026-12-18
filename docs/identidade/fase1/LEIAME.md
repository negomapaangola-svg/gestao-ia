# Identidade Gestão IA — Fase 1

## Conteúdo
- `design/tokens/tokens.css` e `design/tokens/tokens.json`: cores, tipografia, espaçamento, raios, bordas e sombras.
- `docs/identidade/fase1/identidade.md`: quadro de identidade, funções da paleta e comparação antes/depois.
- `design/logo/`: logótipos, símbolo, favicon e ícones SVG para PWA.
- `design/icons/`: 33 ícones SVG individuais e `sprite.svg`.
- `docs/identidade/fase1/preview.html`: pré-visualização responsiva de logótipos, paleta, tipografia, estados e ícones.

## Decisões
A imagem define Sora/Inter, Teal `#0F766E`, Emerald `#10B981`, Gold `#D4A017` e Off-white `#F8FAFC`. O texto usa teal profundo `#0B3F43`; alerta usa um tom restrito `#B4534B`.

- Teal é a cor da acção principal e do lucro.
- Emerald é reservado exclusivamente a indicadores positivos secundários; nunca usar em botões.
- Gold é um destaque raro; nunca usar em números de dinheiro, botões ou lucro.
- Os valores monetários usam sempre a cor de texto.
- Cada ecrã usa no máximo três cores funcionais (fundo, texto e acção). A cor de alerta só entra quando necessária; as bordas mantêm-se neutras.

Os ícones têm traço de 1.8 px e herdam `currentColor`. Google Fonts é carregada externamente; nenhuma fonte ou imagem raster foi incluída.

## Uso
Esta entrega apenas guarda os recursos de identidade para revisão. Os tokens não foram ligados à aplicação e os ficheiros SVG não foram copiados para `public/`. Os componentes React reutilizáveis, como `Icon` e `BrandMark`, ficam para as Fases 2 e 3.