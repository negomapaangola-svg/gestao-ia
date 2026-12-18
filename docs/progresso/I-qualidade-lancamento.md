# Sessão I — Qualidade, lançamento e piloto

## Estado: ABERTA (não concluída)

A automação e os testes funcionam no CI do PR #11. O merge foi aprovado pelo Dono em 2026-12-18 (WAT). Continuam em aberto a identidade visual, o domínio e os contactos, a validação do ambiente publicado e o piloto, que está bloqueado (ver Bloqueios).

## Marco 1 — Base verificada (2026-12-18, WAT)
- main em `99b397c` (PR #9, Sessão H) no início; produção Vercel `dpl_H7xpd1bcw33inntxAXWjhqBqieyd` com esse SHA. O PR #11 foi aberto contra uma main mais recente (`fe901c1`), sem conflitos.
- Supabase de produção com migrações 0001 a 0804. Nenhuma migração nova nesta sessão; nada foi aplicado em produção.
- G e H integradas, mas com validação em falta nos relatórios de origem (ver G-definicoes.md e H-operacao-completa.md).

## Marco 2 — CI
Workflows: `qualidade.yml` (npm ci, typecheck, build, testes), `testes-sql.yml` (Postgres 16 isolado), `e2e.yml` (Supabase local via CLI, build, Playwright desktop e telemóvel). Correm em PRs para a main e em pushes à main.
- Commit `6d82586`: jobs `qualidade`, `sql`, `e2e` e `verificar` com sucesso, em push e em PR.
- Prova de falha: commit `797fcf8` adicionou um teste SQL com asserção falsa; o job `sql` terminou em falha no push e no PR. O ficheiro foi removido em `6e67be6`.
- Preview Vercel `dpl_GyMBeAhG6vt67B9JrmJiriS8SJuS` (READY) correspondeu ao commit `f4917e2` da branch. A correspondência do deployment de produção ao commit integrado é verificada após o merge (ver Marco 6).
- Reprodução local: `TEST_DATABASE_URL=postgres://postgres:postgres@127.0.0.1:5432/postgres bash scripts/testar-sql.sh` (só aceita 127.0.0.1/localhost; cria base temporária, aplica 0001–0804 em ordem, corre `supabase/tests/*.test.sql` e a concorrência; apaga a base).

## Marco 3 — Concorrência do Caixa (duas sessões psql, mesma loja, dados fictícios)
A sessão 1 mantém a transação aberta 4 s antes do COMMIT; a sessão 2 arranca 1,5 s depois e tem de esperar (≥ 1500 ms).
- C1 saída antes do fecho: saída registada uma vez; fecho com sistema 900, diferença 0.
- C2 fecho antes da saída: saída recusada («já foi fechado»), sem movimentos novos.
- C3 fiado de 500 antes do fecho: fecho com 1500 (500 em pagamentos de clientes); dívida 1200→700; vendas, pagamentos de venda e lucro inalterados; recebimento +1 e movimento de caixa +1.
- C4 fecho antes do fiado: pagamento recusado; dívida 1200; sem recebimento.
- Resultado observado: todas as verificações passaram (comentário de diagnóstico do CI no PR #11, commits `8c22c62` e `9d9885e`).

## Marco 4 — E2E no browser (Supabase local isolado, dados fictícios)
Suites `01` a `04`, em desktop e telemóvel (Pixel 5), fuso Africa/Luanda.
- Registo → `/loja/nova`; criar loja com armazéns Casa e Loja.
- Entrada de mercadoria em dois armazéns: stock 10 e 5, total 15.
- Isolamento entre lojas; Caixa sem relatório de lucro e com `lucro_hoje` nulo; Armazém sem Caixa; Caixa sem ecrã de entrada de mercadoria.
- Venda dividida com troco (300 = 250 dinheiro + 100 TPA; dinheiro líquido 200); venda com fiado (50 + 150); pagamento parcial de 100 (falta 150→50, sem venda nova, sem alteração de lucro); venda em espera retomada noutro contexto (uma só venda de 200); transferência de 4 unidades (total 13 inalterado; excesso e Caixa recusados).
- Caixa (dinheiro 550, TPA 100, clientes 100; saída 30; fecho 500 contados, diferença −20 com motivo); Dashboard e Relatórios (vendas 700, custo 420, despesas 30, lucro 250, caixa 520, a receber 50).
- Caixa não reabre; Dono reabre e fecha de novo; histórico com 2 fechos e 1 ativo com diferença 0.
- Teste 03: Dashboard do Dono (vendas 400, lucro 160, caixa 300, a receber 100, Caixa Aberto) e do Caixa (sem lucro, Visão do Mês nem Top Produtos); Armazém sem ecrãs de Caixa e Vendas, transfere e edita preço pela interface (custo intacto).
- Teste 04: análise estática do código — só as cinco cores hex do contrato, sem cores da paleta Tailwind por defeito e sem emojis.
- Os jobs `e2e` terminaram com sucesso no commit `6d82586`. Os valores esperado/observado ficam no artefacto `evidencias-e2e` do GitHub Actions.

## Limitações conhecidas dos testes
- O CI usa o Supabase local (mesmo CLI), não a produção. Isto não prova o ambiente publicado.
- Sem capturas de ecrã. O contrato visual é estático: não verifica dinheiro em carvão, verde só na ação principal, máximo de 3 cores por ecrã nem o tamanho dos botões.
- O registo cria contas já confirmadas (`email_confirm: true`): não existe e-mail de confirmação nem teste de recuperação de acesso.

## Bloqueios (aguardam o Dono)
1. Chave `SUPABASE_SECRET_KEY` antiga não revogada (G: rotação recusada). Evidência de revogação necessária antes do piloto.
2. Backup automático e restauro testado em ambiente isolado: não existem.
3. Decisão sobre confirmação de e-mail no registo (e SMTP próprio).
4. ZIP do PR #1 (identidade visual): por rever e integrar.
5. Domínio próprio e contactos oficiais: por confirmar; sem alteração de DNS sem aprovação.
6. Lojas do piloto, duração, contacto de suporte e critérios de aceitação: por combinar.
7. Aprovação explícita para iniciar o piloto.

## Marco 5 — Limpeza pré-merge
Removidos os passos de diagnóstico temporários dos workflows (comentavam no PR #11) e o workflow temporário do lockfile. O `package-lock.json` fica versionado. Os workflows deixam de correr em pushes à branch da sessão; correm em PRs para a main e em pushes à main.

## Marco 6 — Publicação
Por registar após o merge: commit integrado, deployment de produção e correspondência entre os dois.

## Plano de reversão
Reverter o commit de merge na main (ou `request_rollback` para o deployment de produção anterior); sem migrações nem alterações de base de dados.

## Piloto
NÃO INICIADO. Piloto preparado não é piloto concluído.
