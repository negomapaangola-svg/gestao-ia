import test from "node:test";
import assert from "node:assert/strict";
// @ts-ignore extensao .ts so para o runner do Node
import { navegacaoDoPapel, todosOsItens, itensFolhaMais, PAPEIS_ROTA } from "./modulos.ts";

const titulos = (itens: { titulo: string }[]) => itens.map((i) => i.titulo);

test("Dono: barra, Mais agrupado e engrenagem", () => {
  const n = navegacaoDoPapel("dono");
  assert.deepEqual(titulos(n.barra), ["Início", "Vendas", "Mercadorias", "Mais"]);
  assert.deepEqual(n.mais.map((g: { titulo: string }) => g.titulo), ["Operação", "Pessoas"]);
  assert.deepEqual(titulos(n.mais[0].itens), ["Caixa", "Relatórios"]);
  assert.deepEqual(titulos(n.mais[1].itens), ["Clientes", "Funcionários"]);
  assert.equal(n.canto?.titulo, "Definições");
  assert.equal(n.canto?.href, "/definicoes");
});

test("Caixa: barra curta, Entrada no Mais, sem engrenagem nem Mercadorias, Relatorios ou Funcionarios", () => {
  const n = navegacaoDoPapel("caixa");
  assert.deepEqual(titulos(n.barra), ["Início", "Vendas", "Mais"]);
  assert.deepEqual(titulos(n.mais.flatMap((g: { itens: { titulo: string }[] }) => g.itens)), ["Caixa", "Entrada", "Clientes"]);
  const todos = titulos(todosOsItens(n));
  for (const proibido of ["Definições", "Mercadorias", "Relatórios", "Funcionários", "Alertas"]) assert.ok(!todos.includes(proibido), proibido);
});

test("Armazem: Mercadorias, Alertas e Mais so com Entrada; entra em Mercadorias", () => {
  const n = navegacaoDoPapel("armazem");
  assert.deepEqual(titulos(n.barra), ["Mercadorias", "Alertas", "Mais"]);
  assert.deepEqual(titulos(n.mais.flatMap((g: { itens: { titulo: string }[] }) => g.itens)), ["Entrada"]);
  assert.equal(n.entrada, "/mercadorias");
  const todos = titulos(todosOsItens(n));
  for (const proibido of ["Definições", "Vendas", "Caixa", "Clientes", "Relatórios", "Funcionários", "Início"]) assert.ok(!todos.includes(proibido), proibido);
});

test("quadrados do Mais: ordem Caixa, Clientes, Relatorios, Funcionarios, Entrada e so o que o papel pode abrir", () => {
  assert.deepEqual(titulos(itensFolhaMais(navegacaoDoPapel("dono"))), ["Caixa", "Clientes", "Relatórios", "Funcionários"]);
  assert.deepEqual(titulos(itensFolhaMais(navegacaoDoPapel("caixa"))), ["Caixa", "Clientes", "Entrada"]);
  assert.deepEqual(titulos(itensFolhaMais(navegacaoDoPapel("armazem"))), ["Entrada"]);
});

test("o que esta na barra nao se repete no Mais", () => {
  for (const papel of ["dono", "caixa", "armazem"] as const) {
    const n = navegacaoDoPapel(papel);
    const hrefsMais = new Set(n.mais.flatMap((g: { itens: { href: string }[] }) => g.itens.map((i) => i.href)));
    for (const b of n.barra) if (b.href !== "/mais") assert.ok(!hrefsMais.has(b.href), `${papel}: ${b.href}`);
  }
});

test("cada item do menu e uma rota que o proprio papel pode abrir", () => {
  for (const papel of ["dono", "caixa", "armazem"] as const) {
    for (const item of todosOsItens(navegacaoDoPapel(papel))) {
      const permitidos = (PAPEIS_ROTA as Record<string, readonly string[]>)[item.href];
      assert.ok(permitidos?.includes(papel), `${papel} nao pode abrir ${item.href}`);
    }
  }
});

test("Miller: no maximo 7 elementos na barra e no Mais", () => {
  for (const papel of ["dono", "caixa", "armazem"] as const) {
    const n = navegacaoDoPapel(papel);
    assert.ok(n.barra.length <= 7);
    assert.ok(n.mais.reduce((s: number, g: { itens: unknown[] }) => s + g.itens.length, 0) + 1 <= 7);
  }
});
