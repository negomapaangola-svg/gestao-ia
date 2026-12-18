# Sessão H — Operação completa

## Marco inicial — 2026-12-18 (WAT)
- Base Git: branch criada da main no commit `9f6fca6e919e0602c7e8d9def2bd163497f50253`.
- Contrato consultado. O registo da G indica integração do PR #8 e encerramento parcial. Os testes e as correções de segurança em falta da G não serão retomados nesta sessão; isso não elimina a obrigação de testar a H.
- Verificação de leitura: `package.json` define `typecheck`, `build` e `test`; o último teste configurado cobre o cálculo de fiados. A última migração listada é `0700_definicoes_loja.sql`.
- Esperado neste marco: identificar a base e os comandos existentes, sem tocar em produção. Observado: branch criada e ficheiros consultados; nenhum comando de teste executado, nenhuma captura, migração ou alteração em produção.
- Workflow manual aceite. Estado do dump pré-migração por confirmar. Merge e migrações em produção exigem aprovação separada das alterações concretas. CI permanente, identidade visual, domínio e piloto ficam fora do âmbito.
