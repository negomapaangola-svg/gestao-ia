import test from "node:test";
import assert from "node:assert/strict";
// @ts-ignore extensao .ts so para o runner do Node
import { avaliarSenha, tamanhoSenha, SENHA_MIN, SENHA_MAX } from "./senha.ts";

test("senha vazia nao mostra erro", () => {
  const r = avaliarSenha("");
  assert.equal(r.valida, false);
  assert.equal(r.erro, null);
});

test("senha curta e recusada com mensagem clara", () => {
  const r = avaliarSenha("a".repeat(SENHA_MIN - 1));
  assert.equal(r.valida, false);
  assert.equal(r.forca, "curta");
  assert.ok(r.erro);
});

test("minimo exacto e aceite, sem regras de simbolos", () => {
  const r = avaliarSenha("a".repeat(SENHA_MIN));
  assert.equal(r.valida, true);
  assert.equal(r.forca, "boa");
});

test("aceita espacos e Unicode", () => {
  assert.equal(avaliarSenha("minha loja em luanda").valida, true);
  assert.equal(avaliarSenha("cora\u00e7\u00e3o de a\u00e7\u00facar").valida, true);
});

test("emoji conta como um caracter", () => {
  assert.equal(tamanhoSenha("\u{1F600}".repeat(5)), 5);
});

test("acima do maximo e recusada", () => {
  assert.equal(avaliarSenha("a".repeat(SENHA_MAX + 1)).valida, false);
  assert.equal(avaliarSenha("a".repeat(SENHA_MAX)).valida, true);
});
