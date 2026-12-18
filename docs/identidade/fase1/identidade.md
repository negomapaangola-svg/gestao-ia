# Gestão IA — Quadro de identidade visual (Opção D)

## Direcção visual
Sistema de gestão para pequenas lojas: confiança, clareza operacional e crescimento. A referência apresenta um símbolo “G” com seta ascendente e barras, acompanhado de uma composição tipográfica limpa.

## Paleta extraída da referência
| Cor | Código | Função |
|---|---|---|
| Teal | `#0F766E` | Cor principal: acções primárias, navegação e lucro |
| Emerald | `#10B981` | Apenas indicadores positivos secundários; nunca em botões |
| Gold | `#D4A017` | Destaque raro e pontual; nunca em números de dinheiro, botões ou lucro |
| Off-white | `#F8FAFC` | Fundo geral |
| Texto profundo | `#0B3F43` | Texto, títulos e valores monetários |
| Texto secundário | `#52666A` | Legendas e informação auxiliar |
| Borda | `#E2E8E6` | Divisórias e contornos discretos |
| Alerta | `#B4534B` | Erros, atraso, falta ou prejuízo; uso restrito |

**Regra de cor:** lucro e acção principal usam a mesma cor Teal (`#0F766E`). O Emerald (`#10B981`) fica reservado a indicadores positivos secundários e não pode ser usado em botões. O Gold (`#D4A017`) é um destaque raro: não pode aparecer em números de dinheiro, botões ou lucro.

**Regra de ecrã:** máximo de três cores por ecrã, contando fundo, texto e cor de acção. A cor de alerta só é acrescentada quando necessária para falta, atraso, erro ou prejuízo; bordas permanecem neutras. Valores monetários mantêm sempre a cor de texto, sem excepção.

## Tipografia
- **Títulos:** Sora, peso 600 (Google Fonts).
- **Texto/interface:** Inter, pesos 400–600 (Google Fonts).
- **Números grandes:** Sora, peso 600, com algarismos tabulares.
- A imagem não especifica ficheiros tipográficos; foram escolhidas as famílias indicadas no quadro.

## Forma e profundidade
- Raios: 8 px (pequeno), 12 px (médio), 16 px (cartões), 20 px (superfícies maiores).
- Bordas: 1 px, cor neutra `#E2E8E6`.
- Sombras: discretas, apenas para separar superfícies; sem sombras pesadas.
- Espaçamento baseado em múltiplos de 4 px.

## Ícones
- Traço uniforme de 1.8 px, grelha 24×24, extremidades e junções arredondadas.
- Sem preenchimentos decorativos; cor herdada por `currentColor`.
- Ícones simples e funcionais, adequados a uma interface de gestão.

## Logótipo
O símbolo combina a letra G, uma seta ascendente e barras de crescimento. Foram incluídas versões positiva, completa, sobre fundo escuro e símbolo isolado. Os SVG usam formas vectoriais leves.

## Antes e depois
| Elemento | Identidade anterior indicada | Nova identidade |
|---|---|---|
| Cores | Bege `#F5F0E8`, carvão `#1E1E1E`, verde `#0E9A6B`, vermelho `#D64545`, cinzento `#E8E2D6` | Teal como acção principal e lucro; Emerald apenas em indicadores positivos secundários; Gold apenas como destaque raro; off-white e neutros; alerta restrito |
| Tipografia | Não especificada no material recebido | Sora para títulos/números e Inter para interface |
| Raios | Não especificados | Escala consistente de 8–20 px |
| Ícones | Não especificados | Traço uniforme, 24×24, `currentColor` |

## Integração
Os caminhos dos recursos entregues neste repositório são:
- Tokens: `design/tokens/tokens.css` (dados equivalentes em `design/tokens/tokens.json`).
- Ícones: `design/icons/`, incluindo os SVG individuais e `sprite.svg`.
- Logótipos e ícones PWA: `design/logo/`.

A integração destes recursos na aplicação não faz parte da Fase 1. Os componentes React reutilizáveis, incluindo abstrações como `Icon` e `BrandMark`, serão especificados e entregues nas Fases 2 e 3, conforme aplicável.