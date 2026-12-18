# Gestão IA — Identidade visual Fase 3

## Base
- Branch: identidade/fase3, criada a partir de identidade/fase2.
- Commit da Fase 2: 58b6c833cfbf72fafedc3bb48bea34fc94700bf2.
- PR #13 estava aberto e sem merge no início desta fase.

## Ficheiros
- design/components/fase3/navigation.tsx: navegação inferior/lateral, papéis, cabeçalho, armazém e loja.
- design/components/fase3/feedback.tsx: bottom sheet, confirmação com foco preso, Esc e retorno de foco ao elemento anterior, toast, banner, estados vazios, skeleton e erro.
- design/components/fase3/auth.tsx: login, registo, criar loja e confirmação de e-mail.
- design/components/fase3/components.css e index.ts.
- docs/identidade/fase3/preview.html: demonstração independente.
- docs/identidade/fase3/maquetas/: cinco páginas HTML autónomas e tokens.css partilhado.
- INTEGRACAO.md e VALIDACAO.md.

## Papéis
Dono: sete módulos; os quatro itens principais são Dashboard, Vendas, Caixa e Clientes (por esta ordem). Caixa: Dashboard sem lucro, Vendas, Caixa e Clientes, sem Relatórios. Armazém: apenas Mercadorias. A matriz é visual; a autorização deve continuar no servidor e RLS.

## Decisões
Mobile primeiro; quatro módulos visíveis e Ver mais na barra inferior, barra lateral fixa de 240px em desktop. Teal para acção; valores Kz sempre na cor do texto. Sem dourado ou emerald decorativos. Sora e Inter são as famílias recomendadas via Google Fonts; preview usa fontes de sistema como fallback. Sem dependências npm ou chamadas externas.

## Limites
Preview e maquetas usam dados fictícios. Componentes React importam Icon da Fase 2 e tokens da Fase 1. O fluxo de confirmação de e-mail é apenas visual, pois docs/progresso/G-definicoes.md assinala que confirmação obrigatória ainda não está entregue.