# Progresso — Sessão D (Caixa)

## Estado — 17/12/2026, 12:44 WAT
35% (estimativa). Migração 0300 aplicada no Supabase e versionada; contrato E/F atualizado. A interface /caixa continua sem implementação funcional.

## Commits, preview e PR
- Base main: 0b6cd86; documento inicial: 2711d0f; migração, contrato e resultados SQL: ab952c4.
- Preview de ab952c4: https://gestao-156ohoa3a-negomapaangola-svg.vercel.app — READY na Vercel. Não é um preview funcional de /caixa; o estado READY não valida o fluxo.
- PR para main por abrir; merge deve ser registado separadamente após confirmação.

## Critérios demonstrados em SQL (lojas de teste, transações revertidas)
- [x] Venda de 700 Kz com 1.000 Kz entregues: 300 Kz de troco e 700 Kz em dinheiro físico. O fluxo existente não foi duplicado.
- [x] TPA e Transferência fora do dinheiro físico; saída de 200 Kz deixa 500 Kz. Saída nula em valor, negativa ou sem motivo recusada.
- [x] Fecho exacto sem motivo; fecho 450 contra 500 com motivo e diferença de −50 Kz; sem motivo recusado. Segundo fecho e alteração do registo recusados.
- [x] Venda e saída depois do fecho recusadas; stock inalterado; outra loja continua a operar.
- [x] Isolamento entre lojas; Armazém sem acesso; Caixa sem acesso a custo/lucro e sem permissão de apagar movimentos.
- [x] Mudança de dia em Africa/Luanda: 22:59 UTC e 23:00 UTC caem em dias operacionais distintos; o dia seguinte fica livre.

## Pendências
- [ ] Implementar Caixa de Hoje, movimentos, Nova Saída e Fechar Caixa, com sessão, papel e loja validados no servidor.
- [ ] Demonstrar concorrência com duas sessões (fecho usa FOR UPDATE; vendas/saídas usam FOR SHARE na loja).
- [ ] Correr testes da aplicação, verificação de tipos e build da implementação.
- [ ] Validar preview funcional no browser móvel, registar URL e abrir PR.

## Roteiro para o preview funcional (usar só lojas de teste)
1. Entrar como Dono ou Caixa, vender por 700 Kz com 1.000 Kz entregues e confirmar uma única entrada de 700 Kz com hora, origem e método em /caixa.
2. Fazer vendas por TPA e Transferência e confirmar que os dois valores aparecem separados sem alterar o dinheiro físico. Pagamentos de Clientes fica a zero nesta fase.
3. Tentar saída sem motivo e com valor zero; depois registar 200 Kz com motivo. O dinheiro físico deve passar a 500 Kz imediatamente.
4. Digitar 450 Kz em Contado na mão: Sistema diz 500 Kz e Diferença −50 Kz sem botão Calcular. Confirmar que o motivo é obrigatório. Numa segunda loja ou dia de teste, confirmar fecho exacto sem motivo.
5. Recarregar e confirmar o fecho; tentar outro fecho, saída e venda no mesmo dia. Devem ser recusados, sem mexer no stock. Confirmar que Armazém não abre /caixa e que outra loja não vê os movimentos.

## Decisões
- Sem reabertura e sem saldo de abertura; saídas não limitadas ao saldo do dia. Recebimentos de fiado entram por origem e método, sem venda nova (ver CONTRATO.md).
