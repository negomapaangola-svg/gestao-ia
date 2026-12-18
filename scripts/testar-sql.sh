#!/usr/bin/env bash
# Testes SQL isolados. Nunca usa producao: so aceita Postgres local (127.0.0.1 ou localhost).
# Uso: TEST_DATABASE_URL=postgres://postgres:postgres@127.0.0.1:5432/postgres bash scripts/testar-sql.sh
# Passos: cria uma base temporaria, aplica o bootstrap (papeis e auth ficticios), aplica as migracoes em ordem,
# corre supabase/tests/*.test.sql e a concorrencia do Caixa, e apaga a base no fim.
set -uo pipefail
cd "$(dirname "$0")/.."
ADMIN_URL="${TEST_DATABASE_URL:-postgres://postgres:postgres@127.0.0.1:5432/postgres}"
RESULT_DIR="${RESULT_DIR:-resultados}"
case "$ADMIN_URL" in
  *@127.0.0.1[:/]*|*@localhost[:/]*) ;;
  *) echo "RECUSADO: so e permitido Postgres local de teste (127.0.0.1 ou localhost)." >&2; exit 2 ;;
esac
mkdir -p "$RESULT_DIR"

if [ "${1:-}" = "--negativo" ]; then
  if psql "$ADMIN_URL" -X -q -v ON_ERROR_STOP=1 -c "select 1/0" >/dev/null 2>&1; then
    echo "ERRO: um erro SQL nao foi detetado" >&2; exit 1
  fi
  echo "Controlo negativo OK: um erro SQL faz o psql terminar com codigo diferente de 0" | tee "$RESULT_DIR/negativo.txt"
  exit 0
fi

DB="gestao_teste_$(date +%s)_$$"
URL="${ADMIN_URL%/*}/$DB"
limpar() { psql "$ADMIN_URL" -X -q -c "drop database if exists \"$DB\" with (force)" >/dev/null 2>&1; echo "Base temporaria $DB apagada"; }
trap limpar EXIT
psql "$ADMIN_URL" -X -q -v ON_ERROR_STOP=1 -c "create database \"$DB\"" || exit 1

LOG="$RESULT_DIR/sql.txt"; : > "$LOG"
FALHAS=0
psql "$URL" -X -q -v ON_ERROR_STOP=1 -f supabase/tests/ci/00_bootstrap.sql >>"$LOG" 2>&1 || { echo "FALHOU bootstrap"; tail -n 20 "$LOG"; exit 1; }

for f in $(ls supabase/migrations/*.sql | sort); do
  if psql "$URL" -X -q -v ON_ERROR_STOP=1 -f "$f" >>"$LOG" 2>&1; then
    echo "MIGRACAO OK      $(basename "$f")" | tee -a "$LOG"
  else
    echo "MIGRACAO FALHOU  $(basename "$f")" | tee -a "$LOG"; tail -n 20 "$LOG"; exit 1
  fi
done

for f in supabase/tests/*.test.sql; do
  if psql "$URL" -X -q -v ON_ERROR_STOP=1 -f "$f" >"$RESULT_DIR/$(basename "$f").txt" 2>&1; then
    echo "TESTE OK         $(basename "$f")" | tee -a "$LOG"
  else
    echo "TESTE FALHOU     $(basename "$f")" | tee -a "$LOG"; tail -n 15 "$RESULT_DIR/$(basename "$f").txt"; FALHAS=$((FALHAS+1))
  fi
done

if bash scripts/testar-concorrencia.sh "$URL"; then
  echo "CONCORRENCIA OK" | tee -a "$LOG"
else
  echo "CONCORRENCIA FALHOU" | tee -a "$LOG"; FALHAS=$((FALHAS+1))
fi

[ "$FALHAS" -eq 0 ] && echo "TUDO OK" || echo "$FALHAS grupo(s) falharam"
[ "$FALHAS" -eq 0 ]
