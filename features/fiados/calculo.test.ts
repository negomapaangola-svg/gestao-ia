import test from "node:test";
import assert from "node:assert/strict";
// @ts-ignore extensao .ts so para o runner do Node
import { parseKz, estadoPagamento } from "./calculo.ts";

test("parseKz aceita 5000, 5.000, 12.000,50 e 1,5", () => {
  assert.equal(parseKz("5000"), 500000);
  assert.equal(parseKz("5.000"), 500000);
  assert.equal(parseKz("12.000,50"), 1200050);
  assert.equal(parseKz("1,5"), 150);
  assert.equal(parseKz("abc"), null);
});

test("12.000 com pagamento de 5.000 deixa falta 7.000", () => {
  const e = estadoPagamento("5000", 1200000);
  assert.equal(e.erro, null);
  assert.equal(e.faltaDepoisCent, 700000);
});

test("pagamento de 7.000 deixa falta 0", () => {
  const e = estadoPagamento("7000", 700000);
  assert.equal(e.erro, null);
  assert.equal(e.faltaDepoisCent, 0);
});

test("pagamento acima do que falta e recusado", () => {
  assert.notEqual(estadoPagamento("7001", 700000).erro, null);
  assert.notEqual(estadoPagamento("0", 700000).erro, null);
});
