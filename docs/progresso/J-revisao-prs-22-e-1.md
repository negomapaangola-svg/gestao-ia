# Sessão J — Revisão dos PRs #22 e #1

## PR #22 — Precisa de correções
Aberto, sem merge; HEAD `8e78099`, estado GitHub `unstable`. Checks `e2e`, `qualidade`, `sql` e `verificar` passaram. Revisão estática do diff; leitor de ecrã, foco e sobreposição em dispositivo não validados. Separado da opção B.

Desaparecem automaticamente (~3 s): Produto atualizado, Transferência registada, Saída registada, Venda posta em espera (sem sair), Venda em espera apagada e Cliente criado. São confirmações complementares quando a alteração permanece verificável na interface. Venda confirmada permanece em ecrã próprio. Erros de Caixa, Mercadorias e Vendas não passam a toast no diff.

Antes de integrar: manter região de status montada e atualizar o texto; não roubar nem perder foco no fecho; tratar sucessos repetidos e evitar sucesso sem estado visível após falha ao recarregar a espera. Corrigir duplicação do erro de pagamento em Clientes (mensagem contextual e toast de erro preexistentes) e isolar a animação dos avisos transitórios dos erros persistentes de autenticação. Validar com leitor de ecrã, teclado físico e virtual, painel de espera, navegação e ação fixa a 390 px ou menos.

## PR #1 — Aberto, sem merge
O diff contém apenas `gestao-ia-identidade-visual.zip`. O PR #15 integrou a identidade na main (`afc423f`), incluindo tokens, fontes, logótipos, ícones e componentes. O conector identifica o ZIP mas não expõe o conteúdo. Não foi possível confirmar se há recursos únicos no arquivo; não fechar até inventariar e comparar com a main. Se não houver trabalho a preservar, pedir confirmação operacional para fechar sem merge, referindo o #15.
