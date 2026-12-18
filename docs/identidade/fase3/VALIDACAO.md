# Validação — Fase 3 (PR #14)

## Verificações estáticas executadas
- O IconName de design/components/fase2/Icon.tsx contém os nomes usados na Fase 3: dashboard, vendas, mercadorias, clientes, caixa, relatorios, definicoes, adicionar, fechar, voltar, ver-mais, dinheiro, fiado, troco, sucesso, alerta, erro e saida. Todos estes símbolos também existem em design/icons/sprite.svg.
- O CSS do componente mantém bottom: 20px no desktop e aplica bottom: calc(72px + env(safe-area-inset-bottom)) até 760px.
- Preview e maquetas aplicam o mesmo afastamento do toast até 620px e mantêm bottom: 20px no desktop.
- As cinco maquetas importam maquetas/tokens.css; o preview importa maquetas/tokens.css. Comentários no topo identificam design/tokens/tokens.css como fonte de referência.
- Caminhos relativos dos SVG revistos: as maquetas usam ../../../../design/icons/sprite.svg; o preview usa ../../../design/icons/sprite.svg; os ficheiros de destino existem no ZIP.
- ZIP reconstruído: 20 ficheiros, 19.352 bytes, CRC OK; inclui design/tokens/tokens.css, design/components/fase2/Icon.tsx, design/icons/sprite.svg e maquetas/tokens.css.
- Dono: Dashboard, Vendas, Caixa, Clientes como quatro primeiros itens; matriz e documentação actualizadas.
- INTEGRACAO.md documenta margin-left: 240px no desktop e referencia index.ts.
- Inspecção estática confirmou que as páginas HTML não fazem fetch nem importam cliente Supabase.
- Cálculos aritméticos: dívida 12.000 − 5.000 = 7.000 Kz; falta de caixa 50.000 − 47.000 = 3.000 Kz; excesso com 52.000 = 2.000 Kz; diferença zero com 50.000.

## Registo de validação visual manual — 18/12/2026

**Estado: APROVADA pelo Dono apenas para o preview HTML.**

O Dono confirmou ter executado a validação visual manual em 18/12/2026, cobrindo apenas o preview HTML:
- [x] Preview HTML a 390 px.
- [x] Preview HTML a 1440 px.
- [x] Menus apresentados de acordo com cada papel.
- [x] Aviso/toast acima da barra de navegação inferior.
- [x] Janelas/diálogos: navegação com Tab.
- [x] Janelas/diálogos: navegação inversa com Shift+Tab.
- [x] Janelas/diálogos: fecho com Esc.
- [x] Devolução do foco ao elemento que abriu a janela.

**Limitação expressa:** esta validação cobre apenas o preview HTML. As maquetas do ZIP não foram abrangidas por esta validação visual. Também não cobre os componentes React integrados dentro do site. O comportamento dos componentes React será validado no PR de integração. Não interpretar esta aprovação como validação React.

## Correcção do useTrap — 2026-12-18
- A função de fecho é guardada em `closeRef` e actualizada quando a callback muda.
- O efeito que instala o listener de teclado depende apenas de `[open, ref]`; a tecla Escape chama `closeRef.current()`.
- A limpeza remove o listener e devolve o foco ao elemento anteriormente activo, se ainda estiver ligado ao documento.
- Esta alteração corrige a dependência instável da callback; não constitui prova de validação visual nem de acessibilidade dos componentes React em browser.

## Validação React no site — PENDENTE (PR de integração)

A validação visual manual acima não abrange os componentes React dentro do site. A lista abaixo deverá ser executada no PR de integração, com os componentes React efectivamente montados na aplicação:

- [ ] Browser real a 390 px: disposição, sem cortes ou sobreposições.
- [ ] Browser real a 1440 px: disposição e navegação desktop.
- [ ] Menus e itens apresentados de acordo com cada papel.
- [ ] Aviso/toast acima da barra de navegação inferior e da safe area, sem sobreposição.
- [ ] Em cada diálogo: Tab percorre os controlos e permanece dentro do diálogo.
- [ ] Em cada diálogo: Shift+Tab percorre os controlos no sentido inverso e permanece dentro do diálogo.
- [ ] Em cada diálogo: Esc fecha o diálogo.
- [ ] Ao fechar: o foco regressa ao elemento que abriu o diálogo.
- [ ] Capturas de ecrã a 390 px e 1440 px anexadas como evidência.

**Estado React:** ainda não validado. A aprovação do preview HTML/maquetas não substitui esta verificação.


## Correcção TSX e checks CI — 2026-12-18

- O CI do PR #14 detectou um erro de sintaxe JSX em `design/components/fase3/auth.tsx`: o fragmento aberto no ramo condicional de AuthScreen não estava fechado após o label da palavra-passe. A validação visual anterior cobriu apenas o preview HTML; não exercitou a compilação dos componentes React no site.
- Correcção mínima: acrescentado apenas `</>` imediatamente após o label da palavra-passe, sem alterações a textos, campos, atributos, classes ou comportamento.
- Commit da correcção: `4a645b7e5fc1602736ced8b9c8e17b7e28f317cf`.
- Checks GitHub Actions nesse SHA: Qualidade (success), CI (success), E2E (success; build e Playwright desktop/telemóvel concluídos) e Testes SQL (success).
- Vercel: falha por limite de quota diária de deployments; registada como externa ao código.
- A validação visual dos componentes React integrados no site continua reservada ao PR de integração; este registo de checks não substitui essa validação visual.
