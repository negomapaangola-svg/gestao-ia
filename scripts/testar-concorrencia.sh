#!/usr/bin/env bash
# Concorrencia do Caixa com duas sessoes psql independentes na mesma loja (base de teste, dados ficticios).
# Coordenacao: a sessao 1 abre transacao, executa a operacao e segura a transacao aberta (pg_sleep) antes do COMMIT;
# a sessao 2 arranca 1,5 s depois e tem de ficar bloqueada no bloqueio da linha da loja ate ao COMMIT da sessao 1.
# O tempo da sessao 2 (>= 1500 ms) prova que houve espera real.
set -uo pipefail
cd "$(dirname "$0")/.."
URL="${1:?uso: testar-concorrencia.sh URL_BASE_DE_TESTE}"
RESULT_DIR="${RESULT_DIR:-resultados}"
OUT="$RESULT_DIR/concorrencia"; mkdir -p "$OUT"
REL="$RESULT_DIR/concorrencia.txt"; : > "$REL"
FALHAS=0

uuid() { cat /proc/sys/kernel/random/uuid; }
q() { psql "$URL" -X -tA -v ON_ERROR_STOP=1 -c "$1"; }
eq() { awk "BEGIN{exit !($1==$2)}"; }
check() { # descricao esperado observado
  if eq "$2" "$3" 2>/dev/null || [ "$2" = "$3" ]; then echo "OK    $1 | esperado=$2 observado=$3" | tee -a "$REL"
  else echo "FALHA $1 | esperado=$2 observado=$3" | tee -a "$REL"; FALHAS=$((FALHAS+1)); fi
}
campo() { echo "$1" | cut -d'|' -f"$2"; }

novo_cenario() {
  LOJA=$(uuid); DONO=$(uuid); CAIXA=$(uuid); PROD=$(uuid); CLI=$(uuid)
  psql "$URL" -X -q -v ON_ERROR_STOP=1 -v loja="$LOJA" -v dono="$DONO" -v caixa="$CAIXA" -v prod="$PROD" -v cli="$CLI" \
    -f supabase/tests/concorrencia/fixture.sql >/dev/null
}

snap() {
  q "select concat_ws('|',
   (select count(*) from public.vendas where loja_id='$LOJA'),
   (select coalesce(sum(total),0) from public.vendas where loja_id='$LOJA'),
   (select count(*) from public.pagamentos_venda where loja_id='$LOJA'),
   (select coalesce(sum(valor),0) from public.pagamentos_venda where loja_id='$LOJA'),
   (select coalesce(sum(quantidade*(preco_unitario-custo_unitario)),0) from public.itens_venda where loja_id='$LOJA'),
   (select count(*) from public.recebimentos_fiado where loja_id='$LOJA'),
   (select count(*) from public.caixa_movimentos where loja_id='$LOJA' and origem='recebimento_cliente'),
   (select count(*) from public.caixa_movimentos where loja_id='$LOJA' and origem='saida'),
   (select count(*) from public.caixa_movimentos where loja_id='$LOJA'),
   (select coalesce(sum(valor),0) from public.pagamentos_venda where loja_id='$LOJA' and metodo='fiado') - (select coalesce(sum(valor),0) from public.recebimentos_fiado where loja_id='$LOJA'),
   (select count(*) from public.fecho_caixa where loja_id='$LOJA' and reaberto_em is null))"
}
# campos: 1 vendas_n 2 vendas_total 3 pagamentos_venda_n 4 pagamentos_venda_soma 5 lucro_itens 6 recebimentos_n 7 caixa_recebimentos_n 8 caixa_saidas_n 9 caixa_movimentos_n 10 falta_fiado 11 fechos_ativos

fecho() { q "select sistema_dinheiro||'|'||pagamentos_clientes||'|'||diferenca from public.fecho_caixa where loja_id='$LOJA' and reaberto_em is null"; }

sessao() { # utilizador sql segundos_a_segurar ficheiro
  local t0 t1 rc
  t0=$(date +%s%N)
  { echo "begin;"; echo "select set_config('request.jwt.claims', json_build_object('sub','$1','role','authenticated')::text, true);"; echo "set local role authenticated;"; echo "$2"; echo "select pg_sleep($3);"; echo "commit;"; } | psql "$URL" -X -q -tA -v ON_ERROR_STOP=1 >"$4" 2>&1
  rc=${PIPESTATUS[1]}
  t1=$(date +%s%N)
  echo "$rc" > "$4.rc"; echo $(( (t1-t0)/1000000 )) > "$4.ms"
  return 0
}

par() { # tag user1 sql1 user2 sql2  (sessao 1 segura 4 s; sessao 2 arranca 1,5 s depois)
  sessao "$2" "$3" 4 "$OUT/$1.s1" & local p1=$!
  sleep 1.5
  sessao "$4" "$5" 0 "$OUT/$1.s2" & local p2=$!
  wait "$p1"; wait "$p2"
  S1RC=$(cat "$OUT/$1.s1.rc"); S2RC=$(cat "$OUT/$1.s2.rc"); S2MS=$(cat "$OUT/$1.s2.ms")
}

echo "== Concorrencia do Caixa ($(date -u +%FT%TZ)) ==" | tee -a "$REL"

echo "-- C1: saida confirmada ANTES do fecho" | tee -a "$REL"
novo_cenario; A=$(snap)
par c1 "$CAIXA" "select public.registar_saida('$LOJA', 100, 'Motivo ficticio C1');" "$DONO" "select public.fechar_caixa('$LOJA', 900, null, null);"
B=$(snap)
check "C1 sessao 1 (saida) confirmou" 0 "$S1RC"
check "C1 sessao 2 (fecho) confirmou" 0 "$S2RC"
check "C1 sessao 2 esperou pelo bloqueio (ms >= 1500)" 1 "$([ "$S2MS" -ge 1500 ] && echo 1 || echo 0)"
check "C1 saida registada uma unica vez" 1 "$(campo "$B" 8)"
check "C1 fecho conta a saida uma vez (sistema 1000-100)" 900 "$(campo "$(fecho)" 1)"
check "C1 diferenca 0" 0 "$(campo "$(fecho)" 3)"

echo "-- C2: fecho confirmado ANTES da saida" | tee -a "$REL"
novo_cenario; A=$(snap)
par c2 "$DONO" "select public.fechar_caixa('$LOJA', 1000, null, null);" "$CAIXA" "select public.registar_saida('$LOJA', 100, 'Motivo ficticio C2');"
B=$(snap)
check "C2 sessao 1 (fecho) confirmou" 0 "$S1RC"
check "C2 sessao 2 (saida) recusada" 1 "$([ "$S2RC" != 0 ] && echo 1 || echo 0)"
check "C2 mensagem de dia fechado" 1 "$(grep -q 'ja foi fechado' "$OUT/c2.s2" && echo 1 || echo 0)"
check "C2 sessao 2 esperou pelo bloqueio (ms >= 1500)" 1 "$([ "$S2MS" -ge 1500 ] && echo 1 || echo 0)"
check "C2 nenhuma saida gravada" 0 "$(campo "$B" 8)"
check "C2 movimentos de caixa inalterados" "$(campo "$A" 9)" "$(campo "$B" 9)"
check "C2 fecho com sistema 1000" 1000 "$(campo "$(fecho)" 1)"

echo "-- C3: pagamento de fiado confirmado ANTES do fecho" | tee -a "$REL"
novo_cenario; A=$(snap)
par c3 "$CAIXA" "select public.registar_pagamento_fiado('$LOJA', '$CLI', 500, 'dinheiro');" "$DONO" "select public.fechar_caixa('$LOJA', 1500, null, null);"
B=$(snap)
check "C3 pagamento confirmou" 0 "$S1RC"
check "C3 fecho confirmou" 0 "$S2RC"
check "C3 sessao 2 esperou pelo bloqueio (ms >= 1500)" 1 "$([ "$S2MS" -ge 1500 ] && echo 1 || echo 0)"
check "C3 fecho inclui o recebimento uma vez (1000+500)" 1500 "$(campo "$(fecho)" 1)"
check "C3 pagamentos_clientes no fecho" 500 "$(campo "$(fecho)" 2)"
check "C3 vendas (n) inalteradas" "$(campo "$A" 1)" "$(campo "$B" 1)"
check "C3 vendas (total) inalterado" "$(campo "$A" 2)" "$(campo "$B" 2)"
check "C3 pagamentos_venda (n) inalterados" "$(campo "$A" 3)" "$(campo "$B" 3)"
check "C3 pagamentos_venda (soma) inalterada" "$(campo "$A" 4)" "$(campo "$B" 4)"
check "C3 lucro dos itens inalterado" "$(campo "$A" 5)" "$(campo "$B" 5)"
check "C3 historico de recebimentos +1" "$(( $(campo "$A" 6) + 1 ))" "$(campo "$B" 6)"
check "C3 movimentos de caixa do tipo recebimento +1" "$(( $(campo "$A" 7) + 1 ))" "$(campo "$B" 7)"
check "C3 falta do fiado 1200 -> 700" 700 "$(campo "$B" 10)"
echo "   antes=$A" | tee -a "$REL"; echo "   depois=$B" | tee -a "$REL"

echo "-- C4: fecho confirmado ANTES do pagamento de fiado" | tee -a "$REL"
novo_cenario; A=$(snap)
par c4 "$DONO" "select public.fechar_caixa('$LOJA', 1000, null, null);" "$CAIXA" "select public.registar_pagamento_fiado('$LOJA', '$CLI', 500, 'dinheiro');"
B=$(snap)
check "C4 fecho confirmou" 0 "$S1RC"
check "C4 pagamento recusado" 1 "$([ "$S2RC" != 0 ] && echo 1 || echo 0)"
check "C4 mensagem de caixa fechado" 1 "$(grep -qi 'ja esta fechado' "$OUT/c4.s2" && echo 1 || echo 0)"
check "C4 sessao 2 esperou pelo bloqueio (ms >= 1500)" 1 "$([ "$S2MS" -ge 1500 ] && echo 1 || echo 0)"
check "C4 sem recebimento gravado" "$(campo "$A" 6)" "$(campo "$B" 6)"
check "C4 sem movimento de recebimento" "$(campo "$A" 7)" "$(campo "$B" 7)"
check "C4 divida inalterada (1200)" 1200 "$(campo "$B" 10)"
check "C4 vendas inalteradas" "$(campo "$A" 2)" "$(campo "$B" 2)"
check "C4 fecho com pagamentos_clientes 0" 0 "$(campo "$(fecho)" 2)"

if [ "$FALHAS" -eq 0 ]; then echo "Concorrencia: todas as verificacoes passaram" | tee -a "$REL"; else echo "Concorrencia: $FALHAS verificacao(oes) falharam" | tee -a "$REL"; fi
[ "$FALHAS" -eq 0 ]
