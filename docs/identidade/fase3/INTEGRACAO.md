# Integração no Next.js — Fase 3

Esta entrega é apenas visual. Não integra a aplicação nem altera permissões, rotas ou Supabase.

| Componente | Destino actual/recomendado | Integração futura |
|---|---|---|
| AppNavigation / getModulesForRole | layout autenticado e lib/modulos.ts; substitui a navegação inferior descrita em docs/progresso/A-fundacao.md | Passar papel validado pelo servidor. A matriz visual nunca substitui autorização. |
| ScreenHeader / StoreHeader | cabeçalho comum do layout e páginas app/*/page.tsx | Usar lojaNome e papel de exigirContexto. |
| WarehouseSelector | app/mercadorias/page.tsx e fluxos de stock | Ligar ao armazém activo Loja/Casa. |
| BottomSheet / ConfirmDialog | acções secundárias de vendas, clientes, mercadorias e caixa | Preservar validação e operações no servidor; foco preso, retorno de foco e Esc são UX. |
| Toast / AlertBanner | feedback das Server Actions e alertas | Mapear resultados tipados e alertas de falta, validade e parado. |
| EmptyState / Skeleton / ErrorState | estados das páginas Dashboard, Vendas, Mercadorias, Clientes, Caixa e Relatórios | Substituir estados locais sem mudar fontes de dados. |
| AuthScreen | app/(auth)/login, registo, app/loja/nova e confirmação | Reutilizar apenas layout; manter Server Actions e autenticação actuais. |
| Maquetas HTML | Dashboard, Nova Venda, Detalhe de Cliente, Caixa de Hoje e Relatório do Mês | Referência visual; não usar dados fictícios em produção. |

## Ficheiros e estilos
Importar design/components/fase3/index.ts, navigation.tsx, feedback.tsx, auth.tsx e components.css. Reutilizar design/components/fase2/Icon.tsx, design/icons/sprite.svg e design/tokens/tokens.css. Importar tokens globalmente uma vez. Em desktop, o conteúdo principal do layout autenticado deve reservar margin-left: 240px para não ficar por baixo da barra lateral fixa (.gia-side-nav). Em mobile, remover essa margem. CSS usa --color-bg, --color-surface, --color-text, --color-text-muted, --color-primary, --color-danger, --color-danger-bg, --color-disabled-bg, --color-border, --color-focus, raios, tipografia e sombras já existentes. Não acrescentar hex ou nova paleta.

## Ordem recomendada
1. Integrar tokens, sprite e CSS na branch aprovada.
2. Ligar getModulesForRole à matriz de permissões validada e manter autorização no servidor/RLS.
3. Substituir navegação e cabeçalhos no layout autenticado; testar Dono, Caixa e Armazém.
4. Integrar feedback, estados e diálogos.
5. Aplicar AuthScreen apenas à camada visual, mantendo lógica actual.
6. Integrar maquetas pela ordem Dashboard, Vendas, Cliente/Fiado, Caixa e Relatórios.
7. Executar testes de regressão, acessibilidade, isolamento por loja e papéis antes de qualquer deploy.

## Restrições
Caixa não vê lucro nem Relatórios; Armazém só vê Mercadorias. O Dashboard do Caixa não deve renderizar o valor de lucro. Filtragem visual não é segurança. O documento docs/progresso/G-definicoes.md indica que confirmação obrigatória de e-mail ainda não está entregue; o ecrã é apenas uma maqueta. Não alterar contrato, migrações, dados ou configuração Supabase nesta fase.