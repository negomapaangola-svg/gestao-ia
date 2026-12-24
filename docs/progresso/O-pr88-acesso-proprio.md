# Sessao O — PR #88

- A main ja tem 1106_editar_funcionario_papel_membros.sql. O PR #88 passa a registar a politica de acesso proprio em 1107, sem alterar o SQL executavel.
- O SQL foi aplicado em producao em 23/12/2026 com o nome acesso_proprio_activo_1106. A renumeracao no repositorio nao autoriza reaplicacao nem alteracao do historico remoto.
- PR #91 testado e aprovado pelo Dono; essa validacao nao cobre o T8 nem a revogacao de sessoes.
- Pendente: remover a copia 1106 da branch, alinhar referencias no teste, validar T8 numa base isolada e verificar em browser com conta de teste. Os checks anteriores nao validaram o T8 corrigido. Nao fazer merge antes da validacao.
