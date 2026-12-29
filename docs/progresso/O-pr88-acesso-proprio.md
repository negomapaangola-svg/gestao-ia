# Sessao O — PR #88

- O PR #88 regista no repositorio a politica de acesso proprio em 1119, sem alterar o SQL executavel. As versoes 1106 e 1107 pertencem a outras migracoes na main.
- O SQL foi aplicado em producao em 23/12/2026 com o nome acesso_proprio_activo_1106. A renumeracao no repositorio nao autoriza reaplicacao nem alteracao do historico remoto.
- PR #91 testado e aprovado pelo Dono; essa validacao nao cobre a revogacao de sessoes.
- Checks de 29/12/2026: sql, verificar e qualidade passaram. O e2e falhava por versoes de migracao duplicadas na main, corrigidas no PR #85.
- Pendente: confirmar o e2e apos renumerar para 1119 e verificar em browser com conta de teste (funcionario suspenso). Nao fazer merge antes da validacao.
