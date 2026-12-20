import assert from "node:assert/strict";
import { alertaUrgente, barraLucro, classeLucro, destinoAlerta, estadoLucro, fundoLucro, iconeLucro, maisUrgentes, rotuloLucro, textoAlerta } from "./apresentacao";

assert.equal(classeLucro(5700), "text-carvao");
assert.equal(classeLucro(-200), "text-carvao");
assert.equal(classeLucro(0), "text-carvao");

assert.equal(estadoLucro(1), "positivo");
assert.equal(estadoLucro(-1), "prejuizo");
assert.equal(estadoLucro(0), "zero");
assert.equal(barraLucro(1), "bg-verde");
assert.equal(barraLucro(-1), "bg-vermelho");
assert.equal(barraLucro(0), "bg-carvao opacity-40");
assert.equal(iconeLucro(10), "cima");
assert.equal(iconeLucro(-10), "baixo");
assert.equal(iconeLucro(0), "traco");
assert.equal(rotuloLucro(10), "Lucro");
assert.equal(rotuloLucro(-10), "Prejuízo");
assert.equal(rotuloLucro(0), "Sem lucro");
assert.equal(fundoLucro(1), "");
assert.equal(fundoLucro(-1), "");
assert.equal(fundoLucro(0), "");
for (const v of [1, -1, 0]) {
  assert.ok(!barraLucro(v).includes("yellow") && !barraLucro(v).includes("CA8A04"));
}

assert.equal(textoAlerta("falta", 0), "Sem stock");
assert.equal(textoAlerta("validade", 10), "Expira em 10 dias");
assert.equal(textoAlerta("validade", 1), "Expira em 1 dia");
assert.equal(textoAlerta("validade", 0), "Expira hoje");
assert.equal(textoAlerta("validade", -3), "Vencido há 3 dias");
assert.equal(textoAlerta("parado", 60), "Sem vendas há 60 dias");
assert.equal(alertaUrgente("validade", 10), false);
assert.equal(alertaUrgente("validade", 7), true);
assert.equal(alertaUrgente("validade", -1), true);
assert.equal(alertaUrgente("falta", 0), true);
assert.equal(alertaUrgente("parado", 60), false);
assert.equal(destinoAlerta("falta", "abc"), "/mercadorias/entrada?produto=abc");
assert.equal(destinoAlerta("validade", "abc"), "/mercadorias/gerir?produto=abc");
assert.equal(destinoAlerta("parado", "abc"), "/mercadorias/gerir?produto=abc");

const lista = [
  { tipo: "parado" as const, valor: 40 },
  { tipo: "validade" as const, valor: 9 },
  { tipo: "validade" as const, valor: -2 },
  { tipo: "falta" as const, valor: 0 },
];
const top2 = maisUrgentes(lista, 2);
assert.equal(top2[0].tipo, "falta");
assert.equal(top2[1].valor, -2);
