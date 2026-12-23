import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
// @ts-ignore extensao .ts so para o runner do Node
import { PAPEIS_ROTA } from "./modulos.ts";

// Verificacoes estaticas do codigo da Sessao H. Nao substituem testes de RLS numa base de teste.
const ler = (caminho: string): string => readFileSync(caminho, "utf8");
const semComentarios = (sql: string): string =>
  sql
    .split("\n")
    .filter((l) => !l.trim().startsWith("--"))
    .join("\n");

const MIGRACOES = [
  "supabase/migrations/1108_estado_mercadorias.sql",
  "supabase/migrations/1109_custos_para_dono.sql",
  "supabase/migrations/1110_ultimo_pagamento_fiado.sql",
  "supabase/migrations/1111_stock_minimo.sql",
];

for (const ficheiro of MIGRACOES) {
  test(`${ficheiro}: security definer, search_path vazio e execute so para authenticated`, () => {
    const sql = semComentarios(ler(ficheiro));
    assert.match(sql, /security definer/i);
    assert.match(sql, /set search_path\s*=\s*''/i);
    assert.match(sql, /revoke execute on function[\s\S]*from public, anon/i);
    assert.match(sql, /grant execute on function[\s\S]*to authenticated/i);
  });
}

test("1109 e 1111: so o Dono", () => {
  for (const f of [MIGRACOES[1], MIGRACOES[3]]) {
    const sql = semComentarios(ler(f));
    assert.match(sql, /papel_na_loja\(p_loja\)\s+is distinct from 'dono'/i, f);
    assert.doesNotMatch(sql, /'caixa'|'armazem'/i, f);
  }
});

test("1110: so Dono e Caixa, nunca Armazem", () => {
  const sql = semComentarios(ler(MIGRACOES[2]));
  assert.match(sql, /not in \('dono', ?'caixa'\)/i);
  assert.doesNotMatch(sql, /armazem/i);
});

test("1108 a 1110 so leem: sem insert, update, delete nem alteracoes de tabelas", () => {
  for (const f of MIGRACOES.slice(0, 3)) {
    const sql = semComentarios(ler(f));
    assert.doesNotMatch(sql, /\b(insert\s+into|update\s+public|delete\s+from|truncate|alter\s+table|create\s+table|drop\s+table)\b/i, f);
  }
});

test("1109 devolve so produto_id e preco_custo", () => {
  const sql = semComentarios(ler(MIGRACOES[1]));
  assert.match(sql, /returns table \(produto_id uuid, preco_custo numeric\)/i);
});

test("1110 nao expoe custo", () => {
  assert.doesNotMatch(semComentarios(ler(MIGRACOES[2])), /custo/i);
});

test("/vendas: custos so chamados para o Dono e nunca lidos de produtos_venda", () => {
  const pagina = ler("app/vendas/page.tsx");
  const chamadas = pagina.split("custos_produtos").length - 1;
  assert.equal(chamadas, 1);
  const bloco = pagina.indexOf('ctx.papel === "dono"');
  assert.ok(bloco >= 0);
  assert.ok(pagina.indexOf("custos_produtos") > bloco);
  assert.match(pagina, /exigirContexto\(\["dono", "caixa"\]\)/);
  const selecao = pagina.match(/from\("produtos_venda"\)\.select\("([^"]*)"\)/);
  assert.ok(selecao);
  assert.doesNotMatch(selecao[1], /custo/);
});

test("carrinho: sem acesso direto a custo fora do contexto do Dono", () => {
  const cliente = ler("features/vendas/vendas-cliente.tsx");
  assert.doesNotMatch(cliente, /custo/i);
  const quantidade = ler("features/vendas/fluxo/tela-quantidade.tsx");
  assert.doesNotMatch(quantidade, /supabase|createClient/i);
  assert.match(quantidade, /useCustos\(\)/);
});

test("rotas da H: papeis exigidos pelas paginas", () => {
  assert.match(ler("app/relatorios/page.tsx"), /exigirContexto\(\["dono"\]\)/);
  assert.match(ler("app/definicoes/loja/page.tsx"), /exigirContexto\(\["dono"\]\)/);
  assert.match(ler("app/definicoes/loja/actions.ts"), /exigirContexto\(\["dono"\]\)/);
  assert.match(ler("app/clientes/page.tsx"), /exigirContexto\(\["dono", "caixa"\]\)/);
});

test("reposicao: sem custo e sem cor de alerta", () => {
  const codigo = ler("features/relatorios/reposicao.tsx");
  assert.doesNotMatch(codigo, /preco_custo/);
  assert.doesNotMatch(codigo, /vermelho/);
});

test("PAPEIS_ROTA: Relatorios so Dono; Vendas e Clientes sem Armazem", () => {
  const rotas = PAPEIS_ROTA as Record<string, readonly string[]>;
  assert.deepEqual([...rotas["/relatorios"]], ["dono"]);
  for (const href of ["/vendas", "/clientes"]) {
    assert.ok(rotas[href], href);
    assert.ok(!rotas[href].includes("armazem"), href);
  }
});
