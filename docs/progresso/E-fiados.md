# Progresso - Sessao E (Clientes e Fiados)

## Estado geral
Entregue e integrada na main (merge confirmado). Todos os criterios de aceitacao demonstrados, com uma excecao registada: o pagamento concorrente ao fecho do Caixa nao foi testado com duas sessoes em simultaneo; o Fred aceitou a garantia por desenho (mesmo bloqueio da linha da loja que fechar_caixa). Por isso nao se marca 100% sem esse teste.

## Checklist
- [x] E1 Branch feat/fiados e este documento
- [x] E2 Leitura de CONTRATO.md e progresso A, C e D
- [x] E3 Confirmado no codigo: fiado = pagamentos_venda metodo 'fiado' + vendas.cliente_id
- [x] E4 Migracoes 0400, 0401 e 0402 aplicadas em producao (aprovadas pelo Fred)
- [x] E5 Testes SQL (transaccoes revertidas)
- [x] E6 Lista de Clientes e aba Fiado
- [x] E7 Criar/editar cliente
- [x] E8 Detalhe do cliente
- [x] E9 Registar pagamento
- [x] E10 Ligacao ao Caixa (origem recebimento_cliente)
- [x] E11 CONTRATO.md atualizado
- [x] E12 GitHub Actions e Vercel verdes (PR #5)
- [x] E13 Teste no telemovel feito e aprovado pelo Fred (2 rondas, 2026-12-17)
- [x] E14 PR #5 aberto
- [x] E15 Merge: squash do PR #5 na main, commit fbcc64e, 2026-12-17 14:39 WAT, a pedido do Fred

## Criterios de aceitacao
- [x] 12.000 com 5.000 -> Falta 7.000; depois 7.000 -> Falta 0 e sai da lista
- [x] Pagamento acima do que falta recusado
- [x] Pagamento com dia fechado recusado com mensagem clara
- [x] Dia reaberto pelo Dono volta a aceitar recebimentos (0402; SQL)
- [~] Pagamento concorrente ao fecho: garantido por desenho; nao testado em simultaneo; aceite pelo Fred
- [x] Ordem por maior atraso; Total a receber correto
- [x] Recebimento nao aumenta Vendas nem Lucro
- [x] SECURITY DEFINER, search_path fixo, papel verificado, execute revogado a anon, sem escrita direta
- [x] Separacao entre lojas; papeis (armazem sem acesso, caixa sem lucro e sem apagar)
- [x] Sem apagar cliente com historico de fiado
- [x] Fluxo no telemovel aprovado pelo Fred
- [x] Testes de app, tipos e build verdes

## Migracoes
- 0400_fiados
- 0401_fiados_corrige_data_operacional
- 0402_fiados_respeita_reabertura: a Sessao D passou a permitir reabrir o Caixa; a funcao so recusa com fecho ativo (reaberto_em nulo). Testado: dia fechado recusa; depois de reaberto aceita e o resto fica a 0.

## Merge e conflitos
- Primeiro merge falhou com conflito em docs/CONTRATO.md porque a Sessao D entrou na main. CONTRATO.md foi reposto a base, a main trazida para a branch e a secao da E acrescentada por cima. Segundo merge concluido com sucesso.

## Commits, preview e PR
- PR: https://github.com/negomapaangola-svg/gestao-ia/pull/5 (merged, fbcc64e)
- Preview: https://gestao-ia-git-feat-fiados-negomapaangola-svg.vercel.app
