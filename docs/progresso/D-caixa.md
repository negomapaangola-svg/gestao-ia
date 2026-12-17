# Progresso — Sessão D (Caixa)

## Estado — 17/12/2026, 14:20 WAT
100% — concluída com duas exceções aceites pelo Fred (17/12, 14:17 WAT): os pontos abaixo não foram demonstrados e ficam como risco conhecido, não como critérios cumpridos.

## Merge (registado à parte)
- PR #6 feat/caixa → main integrado em 17/12/2026 ~14:10 WAT, squash, commit f693fae, aprovado pelo Fred. Head do PR: f6ef515.
- As migrações 0300_caixa e 0301_reabrir_caixa já estavam aplicadas no Supabase "Gestao IA" antes do merge; o merge não as reaplicou.

## Entregue
- /caixa: Caixa de Hoje (Dinheiro físico, TPA e Transferência como Banco, Pagamentos de Clientes a zero até à Sessão E), movimentos, Nova Saída, Fechar Caixa com diferença em tempo real e Reabrir Caixa (só Dono, com motivo; fecho anterior preservado).
- Contrato para as Sessões E e F em docs/CONTRATO.md.

## Critérios demonstrados
- [x] BD (lojas de teste, transações revertidas): venda 700 com 1.000 = 700 Kz no dinheiro; TPA/Transferência fora do físico; saída 200 deixa 500; valor e motivo obrigatórios; fecho com e sem diferença; motivo em falta; segundo fecho; saída e venda após fecho recusadas; lojas e papéis separados; dia de Luanda; reabertura (permissões, motivo, histórico, novo fecho, imutabilidade).
- [x] Tipos e build: Vercel READY em 4e52ba9 e em f6ef515 (erro de tipagem de e967b7c corrigido).
- [x] Browser, relato do Fred (17/12): fluxo no preview, reabertura e perfil Armazém aprovados. Sem capturas nem registo detalhado por mim.

## Exceções aceites (não demonstradas)
- Concorrência com duas sessões (venda ou saída em simultâneo com o fecho). Desenho: FOR UPDATE no fecho e reabertura, FOR SHARE nos triggers de vendas e movimentos. Sem teste.
- Testes automáticos da aplicação e da base de dados guardados no repositório. Os testes SQL foram corridos manualmente e não ficaram em ficheiros.

## Decisões
- Reabertura só pelo Dono, com motivo; um fecho ativo por loja e dia.
- Sem saldo de abertura; saídas não limitadas ao dinheiro do dia.
- Recebimentos de fiado: ver CONTRATO.md.
