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

## Pendente
- Ligar `resumo_extra` ao Ver mais do Dashboard e aos Relatórios. Manter a rota de Relatórios reservada ao Dono e não consultar dados financeiros para Armazém.
- Mercadorias (edição, transferência, compras), histórico de fechos, workflow manual, tipos, build, testes SQL em ambiente isolado, regressão no browser, capturas sem dados sensíveis e PR.
- Merge e novas migrações em produção requerem aprovação separada das alterações concretas. CI permanente, identidade visual, domínio e piloto ficam fora do âmbito.
