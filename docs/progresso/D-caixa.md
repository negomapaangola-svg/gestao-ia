# Progresso — Sessão D (Caixa)

## Estado — 17/12/2026, 14:15 WAT
90%. Entregue e integrado na main; não declarado 100% porque dois critérios de aceitação não estão demonstrados (ver Pendências).

## Merge (registado à parte)
- PR #6 feat/caixa → main integrado em 17/12/2026 ~14:10 WAT, squash, commit f693fae, aprovado pelo Fred. Head do PR: f6ef515.
- As migrações 0300_caixa e 0301_reabrir_caixa já estavam aplicadas no Supabase "Gestao IA" antes do merge; o merge não as reaplicou.

## Entregue
- /caixa: Caixa de Hoje (Dinheiro físico, TPA e Transferência como Banco, Pagamentos de Clientes a zero até à Sessão E), movimentos, Nova Saída, Fechar Caixa com diferença em tempo real e Reabrir Caixa (só Dono, com motivo; fecho anterior preservado).
- Contrato para as Sessões E e F em docs/CONTRATO.md.

## Critérios demonstrados
- [x] BD (lojas de teste, transações revertidas): venda 700 com 1.000 = 700 Kz no dinheiro; TPA/Transferência fora do físico; saída 200 deixa 500; valor e motivo obrigatórios; fecho com e sem diferença; motivo em falta; segundo fecho; saída e venda após fecho recusadas; lojas e papéis separados; dia de Luanda; reabertura (permissões, motivo, histórico, novo fecho, imutabilidade).
- [x] Tipos e build: Vercel READY em 4e52ba9 e em f6ef515 (erro de tipagem de e967b7c corrigido).
- [x] Browser, relato do Fred (17/12): teste do fluxo no preview, teste da reabertura e teste do perfil Armazém aprovados. Sem capturas nem registo detalhado por mim.

## Pendências (impedem os 100%)
- [ ] Concorrência com duas sessões (venda ou saída em simultâneo com o fecho). Desenho: FOR UPDATE no fecho e reabertura, FOR SHARE nos triggers de vendas e movimentos. Não demonstrado.
- [ ] Testes automáticos da aplicação e de base de dados guardados no repositório (os testes SQL foram corridos manualmente, não ficaram como ficheiros). Não executados.

## Decisões
- Reabertura só pelo Dono, com motivo; um fecho ativo por loja e dia.
- Sem saldo de abertura; saídas não limitadas ao dinheiro do dia.
- Recebimentos de fiado: ver CONTRATO.md.
