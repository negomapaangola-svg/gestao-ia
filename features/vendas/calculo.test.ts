// Testes do calculo. Correr com: npx tsx features/vendas/calculo.test.ts
import assert from "node:assert";
import { parseMilesimas, totalLinhaCent, parseCentimos, resumoPagamento, formatarCent } from "./calculo";

const q = parseMilesimas("1,5", "kg");
assert.equal(q, 1500);
assert.equal(totalLinhaCent(q as number, 550000), 825000);
assert.equal(formatarCent(825000), "8.250 Kz");
assert.equal(parseMilesimas("1.5", "pcs"), null);
assert.equal(parseMilesimas("2", "pcs"), 2000);
assert.equal(parseMilesimas("0.001", "ltrs"), 1);
assert.equal(parseMilesimas("1.5555", "kg"), null);
assert.equal(totalLinhaCent((parseMilesimas("0.1", "kg") as number) + (parseMilesimas("0.2", "kg") as number), 100), 30);
assert.equal(parseCentimos("3000"), 300000);
assert.equal(parseCentimos("12,5"), 1250);
let r = resumoPagamento(825000, { dinheiro: 300000, tpa: 525000, transferencia: 0, fiado: 0 });
assert.equal(r.falta, 0);
assert.ok(r.valido);
r = resumoPagamento(70000, { dinheiro: 100000, tpa: 0, transferencia: 0, fiado: 0 });
assert.equal(r.troco, 30000);
assert.ok(r.valido);
r = resumoPagamento(70000, { dinheiro: 0, tpa: 0, transferencia: 0, fiado: 0 });
assert.equal(r.falta, 70000);
assert.ok(!r.valido);
r = resumoPagamento(70000, { dinheiro: 0, tpa: 80000, transferencia: 0, fiado: 0 });
assert.ok(!r.valido);
r = resumoPagamento(70000, { dinheiro: 20000, tpa: 0, transferencia: 0, fiado: 50000 });
assert.ok(r.valido);
console.log("calculo: todos os testes passaram");
