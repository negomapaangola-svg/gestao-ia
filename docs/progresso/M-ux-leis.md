# Sessão M — Aplicação de leis e princípios de UX

Base de partida: `main` em `afc423f37fc7f60d555162e9c455e04973304454`.

## Leis tratadas

| Lei | Estado | PR | Branch |
|---|---|---|---|
| Limiar de Doherty | Integrada (squash `9632f65`) | #18 | `feat/m-lei-doherty` |
| Dados indisponíveis (auditoria, Fase 1) | Integrada (squash `601a3a8`) | #21 | `feat/m-dados-indisponiveis` |
| Testes e2e alinhados com a Sessão K | Integrada (squash `9c80cef`) | #23 | `fix/m-e2e-sessao-k` |
| Módulo partilhado de leitura de valores (Fase 1, decisão 1A) | Integrada (squash `60ab858`) | #39 | `feat/m-valores-modulo` |
| Mercadorias e Gerir com leitura de valores (Fase 1, decisão 1A) | Integrada (squash `a7d4e4f`) | #44 | `feat/m-valores-mercadorias` |

## Limiar de Doherty

**Resumo.** O sistema deve responder em menos de cerca de 400 ms ou, se demorar mais, mostrar logo que está a trabalhar. A lei já era uma das 7 leis base (total, falta pagar e diferença atualizam na hora, sem botão Calcular).

**Ecrãs avaliados.**
- Vendas, carrinho e pagamento: cálculos ao vivo no cliente. Já cumprido, sem alteração.
- Vendas, confirmar venda: «A confirmar» durante o envio e «Venda confirmada» só após a resposta. Já cumprido, sem alteração.
- Vendas, aba «Em espera»: a lista podia mostrar «Sem vendas em espera» antes de o servidor responder. Aplicada.
- Clientes, Caixa, Dashboard e Relatórios: não auditados nesta lei. Ficam por avaliar.

**Decisão.** Aplicada, limitada à aba «Em espera» de Vendas (`features/vendas/vendas-cliente.tsx`).
- Cada consulta marca o estado como «a carregar»; as vendas já visíveis mantêm-se.
- «Sem vendas em espera» só aparece após resposta bem-sucedida com zero registos.
- Em falha mostra-se o erro; numa consulta seguinte bem-sucedida só esse erro é limpo.

**Riscos.** Sem alterações a cálculos, permissões, dados, contrato, migrações ou dependências. Sem toques nem pedidos adicionais ao servidor. O Armazém não tem acesso a Vendas.

**SHAs.** Base `afc423f`; commits `e635904` e `72b62a6`; integração por squash em `9632f65`.

**Testes.**
- GitHub Actions no PR #18 (cabeça `72b62a6`): `verificar`, `qualidade`, `sql` e `e2e` com sucesso.
- Preview Vercel do commit `72b62a6` criado manualmente.
- Teste manual feito pelo Dono no preview: resultado positivo. Não foram anexadas capturas.
- No preview apareceram «kHz» em vez de «Kz» e outra legenda no botão de início. Verificou-se que nenhum commit toca nesses ficheiros; o Dono confirmou que se tratava de tradução automática do browser. Não é defeito desta alteração.

**Produção.** Em 2026-12-21 o Dono indicou que verificou a produção e que está tudo certo. Sem capturas anexadas.

**Reversão.** Reverter o merge do PR #18 (ou os commits `e635904` e `72b62a6`). Sem dados nem migrações.

## Dados indisponíveis em Clientes (auditoria, Fase 1)

**Problema.** Se uma consulta de Clientes falhava, os ecrãs mostravam 0 Kz, lista vazia ou «Sem divida», o que parece um saldo confirmado. Princípios: Doherty e Tesler.

**Decisão.** Quando a consulta falha, o ecrã mostra uma mensagem e o botão «Tentar novamente» (atualiza a página). Sem valores inventados.
- Lista de Clientes: total a receber, aba Fiado e aba Todos (a coluna de dívida mostra — se o fiado falhou).
- Detalhe do cliente: saldo («Saldo indisponível», sem barra de progresso nem formulário de pagamento) e histórico.

**Ficheiros.** `app/clientes/page.tsx`, `app/clientes/[id]/page.tsx`, `features/fiados/clientes-cliente.tsx`, `features/fiados/detalhe-cliente.tsx`.

**Riscos.** Sem alterações a consultas, cálculos, permissões, migrações ou `docs/CONTRATO.md`. Sem pedidos novos ao servidor além do refresh a pedido do utilizador.

**Fora do âmbito.** Se a consulta do próprio cliente falhar, o detalhe continua a mostrar «não encontrado». Fica para decisão posterior.

**SHAs.** Base `8018211`; commits `8c55f53` e `d12b985`; integração por squash em `601a3a8`.

**Testes.**
- GitHub Actions no PR #21 (cabeça `f4c1485`, após atualização com a `main`): `verificar`, `qualidade`, `sql` e `e2e` com sucesso.
- Teste manual com falha simulada: não registado. Em 2026-12-21 o Dono indicou que verificou a produção e que está tudo certo, sem detalhe do cenário de falha.

**Reversão.** Reverter o merge do PR #21. Sem dados nem migrações.

## Testes e2e alinhados com a Sessão K

**Problema.** O e2e falhava na `main` desde a integração da Sessão K com a Sessão L, visível nos PR #20 e #21.

**Causa.** `04-contrato-visual.spec.mjs` só aceitava 5 cores e a aplicação usa `#CA8A04` em `fundoLucro` (`features/relatorios/apresentacao.ts`). `03-dashboard-armazem.spec.mjs` procurava `summary` com «Ver mais», mas o Dashboard usa o componente `VerMais` (botão).

**Decisão.** Só testes: `#CA8A04` acrescentado às cores permitidas e seletor trocado por `getByRole('button', { name: 'Ver mais' })`. Sem alterações à aplicação, a `docs/CONTRATO.md` ou migrações.

**Nota (atualizada em 2026-12-22).** Na altura do PR #23, manter o `#CA8A04` em `fundoLucro` contrariava o contrato (Sessão K, opção B: sem amarelo fora da paleta). Na `main` atual já não há amarelo: `fundoLucro` devolve texto vazio e só a barra lateral do cartão de lucro leva cor. O teste `04-contrato-visual.spec.mjs` permite só `F8FAFC`, `0B3F43`, `0F766E`, `B4534B` e `E2E8E6` e descreve-se como «sem amarelo». O `e2e` do PR #45 passou com esse teste. A decisão pendente sobre manter ou remover o amarelo deixa de ter objeto. A pesquisa de código do GitHub não foi fiável (zero resultados, marcada como incompleta); a conclusão assenta na leitura direta do teste e de `apresentacao.ts`. Pastas fora das que o teste percorre (`docs/`, `design/`, `supabase/`, `scripts/`) não foram pesquisadas.

**SHAs.** Base `8018211`; commits `134b71d` e `6bdf00e`; integração por squash em `9c80cef`. Checks do PR #23 todos com sucesso.

**Reversão.** Reverter o merge do PR #23. Sem dados nem migrações.

## Módulo partilhado de leitura de valores (Fase 1)

**Resumo.** Decisão 1A do Dono (2026-12-22). Acrescenta `lib/valores.ts` com `lerCentimos` e `lerMilesimas`, e `lib/valores.test.ts` com 9 testes, ligado ao `npm test`. Os dois devolvem inteiros (cêntimos e milésimas).

**Regras.**
- Ponto só como milhares (grupos de 3); vírgula para os cêntimos.
- Ponto decimal em Kz é recusado com mensagem clara.
- `pcs` só aceita inteiros.
- `kg` e `ltrs` aceitam ponto ou vírgula, até 3 casas.

**Âmbito.** Sem uso nos ecrãs: o PR não altera comportamento, cálculos, permissões, dados, contrato nem migrações.

**SHAs.** Cabeça do PR `8bfd5ab`; integração por squash em `60ab858`. O registo deste PR em `docs/progresso/` foi integrado no PR #41 (squash `3c4054d`).

**Testes.** GitHub Actions no PR #39: `verificar`, `qualidade`, `sql`, `e2e` e Vercel Preview Comments com sucesso. Os logs detalhados do `e2e` não foram lidos.

**Reversão.** Reverter o merge do PR #39. Sem dados nem migrações.

## Mercadorias e Gerir com leitura de valores (Fase 1)

**Resumo.** Primeiro módulo a usar `lib/valores.ts` nos ecrãs (decisão 1A do Dono, 2026-12-22). Quantidade, custo e preço passam a ser lidos pelo módulo partilhado, com os formatos «5.000», «5 000» e «5000,50».

**Ficheiros.**
- `features/mercadorias/valores.ts` (novo): `lerQuantidadeMercadoria` e `lerPrecoMercadoria`. A quantidade tem de ser maior que zero e caber em `numeric(14,3)` (máximo de 14 algarismos contando as milésimas); `lerMilesimas` sozinho aceitava até 12 algarismos inteiros.
- `features/mercadorias/entrada-form.tsx`: erro junto a cada campo; «Continuar» só ativa com os três valores válidos; preço pré-preenchido com vírgula decimal (antes vinha com ponto e seria recusado).
- `app/mercadorias/gerir/page.tsx`: o preço de edição e a quantidade de transferência são validados no servidor. A unidade da transferência é lida da base de dados e não do formulário. O preço pré-preenchido usa vírgula. A regex antiga `NUM` foi removida.

**Riscos.** Sem alterações a base de dados, migrações, permissões, `docs/CONTRATO.md` ou dependências. As mensagens de erro e permissões de Gerir mantêm-se. Quem escrevia o preço ou a quantidade com ponto decimal (por exemplo `1500.50` em Kz) passa a receber erro; em `kg` e `ltrs` o ponto decimal continua aceite.

**SHAs.** Integração por squash em `a7d4e4f`. O registo deste PR em `docs/progresso/` foi integrado no PR #45 (squash `766df5f`).

**Testes.**
- GitHub Actions no PR #44: `verificar`, `qualidade`, `sql`, `e2e` e Vercel Preview Comments com sucesso (e2e concluído às 16:28 WAT). Os logs detalhados não foram lidos.
- Não foram escritos testes novos para Entrada nem Gerir.
- Validação no browser (móvel): não feita. Casos por validar: «5.000», «5 000», «5000,50», ponto decimal em Kz, `pcs` com decimais, `kg` com 4 casas e quantidade acima do limite.

**Reversão.** Reverter o merge do PR #44. Sem dados nem migrações.

**Próximos PRs, um por módulo.** Salário, Caixa, Fiados, Vendas.

## Auditoria dos 30 princípios (em curso)

Só leitura; nenhuma alteração aplicada. Vendas, Dashboard e Relatórios auditados pelo código, sem validação no browser. Fiados e Caixa foram auditados pelo código na sessão, mas os achados ainda não estão registados aqui. Mercadorias e Definições por auditar; animações (`Toast`, `BottomSheet`) por auditar.

**Achados em Vendas.**
- Várias ações mostram `error.message` do servidor ao utilizador; deve passar a texto simples em português.
- Fiado a vermelho no ecrã «Venda confirmada»: decisão do Dono (alerta legítimo ou não).
- Postel: o campo de valores de Vendas ainda não usa o módulo partilhado; fica para o PR de Vendas. Em Mercadorias e Gerir foi tratado no PR #44.
- Princípios de animação: sem animações encontradas no código lido; por auditar.

## Auditoria: Dashboard e Relatórios (2026-12-22)

**Lido.** `app/page.tsx`, `app/relatorios/page.tsx` e, em `features/relatorios/`, `dados.ts`, `apresentacao.ts`, `cartao-lucro.tsx`, `periodo.tsx`, `graficos.tsx`, `alertas-lista.tsx`, `top-produtos.tsx`, `atualizar-auto.tsx`. **Não lido:** `app/error.tsx`, `components/ui` (`Card`, `Badge`, `VerMais`, `BotaoNovaVenda`, `estados`), as funções SQL e `config.ts`. Sem browser: nada abaixo foi validado visualmente nem em móvel.

**Cumprido pelo código.**
- Hick e Miller: o Dashboard do Dono mostra 3 números (Lucro de Hoje, Vendas de Hoje, Caixa) e uma ação (Nova Venda); o resto fica em «Ver mais».
- Doherty: esqueletos com `aria-busy`; atualização automática a cada 15 s e ao voltar ao ecrã, sem botão; a troca Dia/Semana/Mês é instantânea.
- Fitts: botões Dia/Semana/Mês e linhas de alerta com `min-h-12`.
- A cor não é o único sinal: o lucro tem palavra e ícone; Vendas tracejada e Lucro cheia no gráfico; valores em Kz na cor do texto.
- Dados indisponíveis: `lerResumo`, `lerMes` e `lerExtra` lançam erro em vez de devolver 0; dia, semanas e série devolvem `null` e o ecrã diz «Dados deste período ainda não disponíveis».
- Papéis: o Armazém só vê Alertas; Relatórios exige Dono; o Caixa não recebe lucro.

**Risco médio.**
- `periodo.tsx` usa `(dia | semana | mes) ?? mes`. `lerDia` e `lerSemanas` engolem qualquer erro e devolvem `null`, e o ecrã atualiza a cada 15 s mantendo o modo escolhido. Se uma consulta falhar numa atualização com o Dia selecionado, aparecem os números do mês sob o título «Visão do Dia». Não reproduzido.
- Relatórios mostra `pagamentosClientesMes ?? pagamentosClientesHoje` com o mesmo rótulo: sem o valor do mês, mostra o de hoje num relatório mensal, sem aviso.
- `lerResumo` devolve `vendasSemCusto`, mas o Dashboard não o usa; só os Relatórios avisam de vendas sem custo. O Lucro de Hoje pode estar subestimado sem sinal.
- O Dono não vê todos os alertas: o Dashboard mostra 2 e os Relatórios 3, sem «Ver todos». No Dashboard ficam dentro de «Ver mais».
- Um `Promise.all` com leituras que lançam erro faz falhar a página inteira (Dashboard e Relatórios, 10 consultas), incluindo os números que funcionavam. O comportamento de `app/error.tsx` não foi lido.

**Risco baixo.**
- Botões Dia e Semana desativados só com `opacity-50`, sem explicação.
- Gráficos: detalhe só ao tocar; `role="img"` com legenda genérica, sem os valores para leitor de ecrã. Segundo o contrato, a série do dia tem 8 pontos e a da semana 7, o que dá colunas de toque de cerca de 38 e 43 unidades de largura (de 340), abaixo de 48 px.
- O Relatórios aberto repete 10 consultas a cada 15 s por dispositivo.
- Uma série vazia devolve `null` e o ecrã diz «ainda não disponíveis» em vez de «sem movimento».
- `graficos.tsx` escreve `#0B3F43` e `#fff` no código em vez de usar os tokens do tema; `#0B3F43` está na lista do teste, `#fff` tem 3 dígitos e o teste não o lê.

**Comparação com `docs/CONTRATO.md` (sem alterações ao contrato).**
- Paleta: o código coincide com o contrato (identidade da Sessão J). A descrição do projeto usa a paleta anterior (`#F5F0E8`, `#1E1E1E`, `#0E9A6B`, `#D64545`, `#E8E2D6`), que o contrato só mantém como histórico.
- Cor do lucro (Sessão K, opção B): `estadoLucro`, `barraLucro`, `rotuloLucro`, `BarraLucro` e `SinalLucro` existem como descrito; sem amarelo. O alerta vermelho no Dashboard e nos Relatórios só aparece em prejuízo, falta de stock e validade, como o contrato permite.
- Semanas: `Math.min(Math.ceil(hoje / 7), 4)` coincide com Sem4 do dia 22 ao fim do mês. Séries nulas e a frase «Dados deste período ainda não disponíveis» coincidem com o contrato.
- Ligações dos alertas: só Dono e Armazém, nunca o Caixa, como no contrato.
- Contrato desatualizado (a decidir pelo Dono): a secção da Sessão F diz que Caixa fechado, Pagamentos de Clientes e Total a receber não aparecem na interface, mas já aparecem em «Ver mais»; diz que `alertas_loja` recebe `p_dias_parado` e `p_dias_validade` com valores em `config.ts`, mas o código chama-a sem esses parâmetros e `dados.ts` indica que usa as definições da loja (0700); o contrato fala de barras de Despesas em cinzento neutro e o código usa `#0B3F43` com opacidade 0,4; o aviso de vendas sem custo tem texto diferente («Aviso: existem vendas sem custo, fora do lucro»).
- Em aberto no contrato: Caixa com entradas a verde e saídas a vermelho. O contrato não inclui saídas na lista de usos permitidos do vermelho; decisão do Dono.
