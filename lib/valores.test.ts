import test from "node:test";
import assert from "node:assert/strict";
// @ts-ignore extensao .ts so para o runner do Node
import { lerCentimos, lerMilesimas, centimosParaKz, milesimasParaNumero } from "./valores.ts";

function cent(texto: string): number | string {
  const r = lerCentimos(texto);
  return r.ok ? r.valor : r.erro;
}

function mil(texto: string, unidade: "pcs" | "kg" | "ltrs"): number | string {
  const r = lerMilesimas(texto, unidade);
  return r.ok ? r.valor : r.erro;
}

test("ponto de milhares com 3 digitos", () => {
  assert.equal(cent("150.000"), 15000000);
  assert.equal(cent("5.000"), 500000);
  assert.equal(cent("1.000.000"), 100000000);
});

test("espaco, espaco duro e espaco fino como milhares", () => {
  assert.equal(cent("150 000"), 15000000);
  assert.equal(cent("150\u00a0000"), 15000000);
  assert.equal(cent("150\u202f000"), 15000000);
});

test("virgula para os centimos", () => {
  assert.equal(cent("1.500,50"), 150050);
  assert.equal(cent("5000,50"), 500050);
  assert.equal(cent("5,5"), 550);
  assert.equal(cent("0,05"), 5);
  assert.equal(cent("5000"), 500000);
  assert.equal(cent("0"), 0);
});

test("ponto como decimal e recusado com mensagem clara", () => {
  for (const t of ["5.5", "5.00", "5000.50"]) {
    assert.equal(cent(t), "Use vírgula para os cêntimos.");
  }
});

test("formatos invalidos sao recusados", () => {
  for (const t of ["1.50.000", "-5", "abc", "5,", ",5", "5,555", "1..000", "12 34"]) {
    assert.equal(typeof cent(t), "string", t);
  }
  assert.equal(cent(""), "Escreva um valor.");
  assert.equal(cent("   "), "Escreva um valor.");
});

test("limite de 12 digitos inteiros", () => {
  assert.equal(typeof cent("1".repeat(13)), "string");
  assert.equal(cent("9".repeat(12)), Number("9".repeat(12)) * 100);
});

test("pcs: inteiros, com ou sem milhares", () => {
  assert.equal(mil("5", "pcs"), 5000);
  assert.equal(mil("1.000", "pcs"), 1000000);
  assert.equal(mil("1 000", "pcs"), 1000000);
  assert.equal(mil("1,5", "pcs"), "Pcs só aceita números inteiros.");
  assert.equal(mil("1.5", "pcs"), "Pcs só aceita números inteiros.");
});

test("kg e ltrs: decimal com ponto ou virgula, ate 3 casas", () => {
  assert.equal(mil("1,5", "kg"), 1500);
  assert.equal(mil("1.5", "ltrs"), 1500);
  assert.equal(mil("1.500", "kg"), 1500);
  assert.equal(mil("0,001", "kg"), 1);
  assert.equal(mil(",5", "kg"), 500);
  assert.equal(mil("12", "kg"), 12000);
  assert.equal(mil("1,2345", "kg"), "Use até 3 casas decimais.");
  assert.equal(typeof mil("abc", "kg"), "string");
  assert.equal(typeof mil("-1", "kg"), "string");
  assert.equal(mil("", "kg"), "Escreva a quantidade.");
});

test("conversoes", () => {
  assert.equal(centimosParaKz(150050), 1500.5);
  assert.equal(milesimasParaNumero(1500), 1.5);
});
