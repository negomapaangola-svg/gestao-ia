# Adenda à proposta O — limpeza do hash provisório

Complementa [a proposta de revogação de sessões](O-revogacao-sessoes.md). Só proposta: não altera o rascunho 1104 nem produção.

A migração 1100 guarda em `funcionarios_senha_provisoria` uma cópia do hash provisório por conta e elimina-a quando a troca obrigatória termina. Sem essa referência, `concluir_troca_palavra_passe()` recusa concluir uma troca pendente. Por isso, não apagar o hash apenas porque a conta foi suspensa numa loja.

- Suspensão temporária: manter a referência enquanto a troca estiver pendente. Na reactivação, preservar a exigência de novo login e de troca obrigatória, quando aplicável.
- Desligamento definitivo: limpar a cópia apenas quando estiver confirmado que nenhuma outra associação da conta depende dela e que a conta não precisa de concluir essa troca. Não limpar apenas com base no estado de uma loja.
- Troca concluída: manter a limpeza já existente. Definir o tratamento de registos órfãos antes de implementar qualquer limpeza automática.

## Validação em ambiente de teste

Confirmar que a suspensão e reactivação não impedem concluir a troca, que desligar numa loja não prejudica outra associação da mesma conta e que o desligamento definitivo elegível elimina só a cópia provisória, sem alterar credenciais nem sessões no Auth.
