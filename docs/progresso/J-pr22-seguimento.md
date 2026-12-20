# Sessão J — Seguimento do PR #22 (20/12/2026)

- `618a044`: erro de autenticação persistente no formulário, sem toast.
- `38cf3e2`: região de anúncio separada e remoção do botão focável dos toasts de sucesso; validação assistiva pendente.
- CI: `verificar`, `qualidade` e `sql` passaram; `e2e` falhou no job `156324685319`. A consulta não devolveu o log; teste e causa por confirmar. Não atribuir ao teste anterior de Armazém sem evidência.
- Preview: o bot da Vercel registou um deployment recusado por limite diário (`api-deployments-free-per-day`). Isto não explica o e2e; o preview do commit final ainda precisa de validação.
- Bloqueio funcional: `porEmEspera` ainda mostra sucesso após falha de `carregarEspera`. Confirmar o ID guardado na lista recarregada antes do toast; em caso de falha, manter mensagem contextual e permitir recarregar sem gravar novamente. Correção ainda não publicada.
- Sem merge. Manter separado da opção B. PR #1 não alterado.
