# Sessão I — Qualidade, lançamento e piloto

## Estado: ABERTA (não concluída)

A automação e os testes estão a funcionar no CI do PR #11 (rascunho). Faltam merge aprovado, identidade visual, domínio e contactos, e piloto. O piloto está bloqueado (ver Bloqueios).

## Marco 1 — Base verificada (2026-12-18, WAT)
- main em `99b397c` (PR #9, Sessão H) no início; produção Vercel `dpl_H7xpd1bcw33inntxAXWjhqBqieyd` com esse SHA. O PR #11 foi aberto contra uma main mais recente (`fe901c1`), sem conflitos.
- Supabase de produção com migrações 0001 a 0804. Nenhuma migração nova nesta sessão; nada foi aplicado em produção.
- G e H integradas, mas com validação em falta nos relatórios de origem (ver G-definicoes.md e H-operacao-completa.md).

## Marco 2 — CI (PR #11)
Workflows: `qualidade.yml` (npm ci, typecheck, build, testes), `testes-sql.yml` (Postgres 16 isolado), `e2e.yml` (Supabase local via CLI, build, Playwright desktop e telemóvel).
- Commit `f4917e2`: jobs `qualidade`, `sql`, `e2e` e `verificar` concluídos com sucesso, em push e em PR.
- Prova de falha: commit `797fcf8` adicionou um teste SQL com asserção falsa; o job `sql` terminou em falha no push e no PR. O ficheiro foi removido em `6e67be6`.
- Preview Vercel `dpl_GyMBeAhG6vt67B9JrmJiriS8SJuS` (READY) corresponde ao commit `f4917e2` da branch. A correspondência do deployment de produção ao commit integrado fica por verificar após o merge aprovado.
- Reprodução local: `TEST_DATABASE_URL=postgres://postgres:postgres@127.0.0.1:5432/postgres bash scripts/testar-sql.sh` (só aceita 127.0.0.1/localhost; cria base temporária, aplica 0001–0804 em ordem, corre `supabase/tests/*.test.sql` e a concorrência; apaga a base).

## Marco 3 — Concorrência do Caixa (duas sessões psql, mesma loja, dados fictícios)
A sessão 1 mantém a transação aberta 4 s antes do COMMIT; a sessão 2 arranca 1,5 s depois e tem de esperar (≥ 1500 ms).
- C1 saída antes do fecho: saída registada uma vez; fecho com sistema 900, diferença 0.
- C2 fecho antes da saída: saída recusada («já foi fechado»), sem movimentos novos.
- C3 fiado de 500 antes do fecho: fecho com 1500 (500 em pagamentos de clientes); dívida 1200→700; vendas, pagamentos de venda e lucro inalterados; recebimento +1 e movimento de caixa +1.
- C4 fecho antes do fiado: pagamento recusado; dívida 1200; sem recebimento.
- Resultado observado: todas as verificações passaram (comentário de diagnóstico do CI no PR #11, commit `8c22c62`/`9d9885e`).

## Marco 4 — E2E no browser (Supabase local isolado, dados fictícios)
Suites `01-fundacao-mercadorias` e `02-vendas-caixa`, em desktop e telemóvel (Pixel 5), fuso Africa/Luanda.
- Registo → `/loja/nova`; criar loja com armazéns Casa e Loja.
- Entrada de mercadoria em dois armazéns: stock 10 e 5, total 15.
- Isolamento entre lojas; Caixa sem relatório de lucro e com `lucro_hoje` nulo; Armazém sem Caixa; Caixa sem ecrã de entrada de mercadoria.
- Venda dividida com troco (300 = 250 dinheiro + 100 TPA; dinheiro líquido 200); venda com fiado (50 + 150); pagamento parcial de 100 (falta 150→50, sem venda nova, sem alteração de lucro); venda em espera retomada noutro contexto (uma só venda de 200); transferência de 4 unidades (total 13 inalterado; excesso e Caixa recusados).
- Caixa (dinheiro 550, TPA 100, clientes 100; saída 30; fecho 500 contados, diferença −20 com motivo); Dashboard e Relatórios (vendas 700, custo 420, despesas 30, lucro 250, caixa 520, a receber 50).
- Caixa não reabre; Dono reabre e fecha de novo; histórico com 2 fechos e 1 ativo com diferença 0.
- Os jobs `e2e` terminaram com sucesso no commit `f4917e2`. Os valores esperado/observado ficam no artefacto `evidencias-e2e` do GitHub Actions.

## Limitações conhecidas dos testes
- O CI usa o Supabase local (mesmo CLI), não a produção. Isto não prova o ambiente publicado.
- Transferência, Dashboard e Relatórios são validados por RPC e carregamento de página; não há teste de interface para `/mercadorias/gerir` nem para o conteúdo visual do Dashboard.
- O registo cria contas já confirmadas (`email_confirm: true`): não existe e-mail de confirmação nem teste de recuperação de acesso.
- Sem capturas de ecrã nem teste de cores/contrato visual.

## Bloqueios (aguardam o Dono)
1. Chave `SUPABASE_SECRET_KEY` antiga não revogada (G: rotação recusada). Evidência de revogação necessária antes do piloto.
2. Backup automático e restauro testado em ambiente isolado: não existem.
3. Decisão sobre confirmação de e-mail no registo (e SMTP próprio).
4. ZIP do PR #1 (identidade visual): por rever e integrar.
5. Domínio próprio e contactos oficiais: por confirmar; sem alteração de DNS sem aprovação.
6. Lojas do piloto, duração, contacto de suporte e critérios de aceitação: por combinar.
7. Aprovação explícita para merge do PR #11 e para iniciar o piloto.

## Antes do merge (limpeza)
- Remover `.github/workflows/sessao-i-lockfile.yml` (o `package-lock.json` já está na branch).
- Remover os passos «Diagnóstico no PR (temporário)» de `testes-sql.yml` e `e2e.yml`.
- Confirmar que o deployment de produção corresponde ao commit integrado.

## Plano de reversão
Fechar o PR ou reverter os commits da branch; sem migrações nem alterações em produção.

## Piloto
NÃO INICIADO. Piloto preparado não é piloto concluído.
