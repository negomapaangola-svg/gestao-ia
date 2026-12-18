# Sessão H — Operação completa

## Marco inicial — 2026-12-18 (WAT)
- Base Git: branch criada da main no commit `9f6fca6e919e0602c7e8d9def2bd163497f50253`.
- Contrato consultado. O registo da G indica integração do PR #8 e encerramento parcial. Os testes e as correções de segurança em falta da G não serão retomados nesta sessão; isso não elimina a obrigação de testar a H.
- `package.json` define `typecheck`, `build` e `test`. Nenhum destes comandos foi executado neste marco.

## Migrações e vendas em espera — 2026-12-18 (WAT)
- Produção Supabase `ilvwgmttdcrbhgepfpfi`: migrações 0800, 0801 e 0802 aplicadas, sem dump prévio nem teste isolado. O Supabase confirmou sucesso nas três aplicações.
- 0800 (`e791e33`): consulta a `pg_class` e `pg_policies` confirmou o esperado: RLS ativo e uma política SELECT. A tabela tinha zero linhas no momento da verificação.
- 0801 (`6c05ee3`): consulta a `pg_proc` com `has_function_privilege` confirmou que guardar, confirmar e apagar têm EXECUTE para authenticated e não para anon. Isto não testa o comportamento das funções com sessões reais.
- O mesmo commit contém o teste SQL 0800/0801. Ainda não executado. Ecrã de vendas na branch (`0e5d83a`), sem build nem validação em dois aparelhos. Antes do merge, verificar recuperação após falha entre guardar e confirmar, retenção de linhas indisponíveis e tratamento dos rascunhos antigos em aparelhos partilhados.
- 0802 (`2e52af8`): `has_function_privilege` confirmou EXECUTE para authenticated e não para anon. A leitura de `total_a_receber` sem sessão foi recusada. Ainda não houve comparação Dashboard/Relatórios–SQL com Dono e Caixa.
- Dashboard e Relatórios ligados a `resumo_extra` (`e326c7e`), sem build nem validação no browser.

## Histórico de fechos — 2026-12-18 (WAT)
- 0803 aplicada em produção. `has_function_privilege`: EXECUTE para authenticated, não para anon. Na base havia 2 fechos (1 ativo, 1 reaberto) no momento da verificação.
- Página `/caixa/historico` (`4dfc78c`) e ligação no Caixa (`fa81e82`). Só Dono e Caixa. Sem build, sem teste SQL, sem validação no browser.
- "Quem fechou" aparece como e-mail: não existe tabela de perfis com nomes.

## Editar, transferir e compras — 2026-12-18 (WAT)
- 0804 aplicada em produção: `editar_produto`, `transferir_stock`, `lista_compras`. `has_function_privilege`: EXECUTE para authenticated, não para anon. O comportamento não foi testado com sessões reais.
- `editar_produto` não altera o custo (só entradas de stock o alteram). Não foi confirmado se `itens_venda` guarda o custo de cada venda.
- `transferir_stock` bloqueia a linha de origem e recusa stock insuficiente, armazéns iguais e quantidade não positiva. Sem teste de concorrência. Nenhuma transferência deixa rasto de movimento: só o stock por armazém muda.
- `lista_compras` usa um limite único (5 unidades no total). Não há stock mínimo por produto.
- Ecrãs `/mercadorias/gerir` e `/mercadorias/compras`, com ligações na página de Mercadorias. Só Dono e Armazém. Sem typecheck, build nem validação no browser. Os tipos TypeScript (`rpc`) não foram regenerados.

## Pendente
- Workflow manual: deixado de fora por decisão do utilizador.
- Typecheck, build, testes SQL em ambiente isolado (0800–0804), regressão no browser com Dono, Caixa e Armazém, capturas sem dados sensíveis.
- Merge e novas migrações em produção requerem aprovação separada. CI permanente, identidade visual, domínio e piloto ficam fora do âmbito.
