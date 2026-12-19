import assert from "node:assert/strict";
import { alertaUrgente, classeLucro, maisUrgentes, textoAlerta } from "./apresentacao";

assert.equal(classeLucro(5700), "text-carvao");
assert.equal(classeLucro(-200), "text-carvao");
assert.equal(classeLucro(0), "text-carvao");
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

const lista = [
  { tipo: "parado" as const, valor: 40 },
  { tipo: "validade" as const, valor: 9 },
  { tipo: "validade" as const, valor: -2 },
  { tipo: "falta" as const, valor: 0 },
];
const top2 = maisUrgentes(lista, 2);
assert.equal(top2[0].tipo, "falta");
assert.equal(top2[1].valor, -2);
