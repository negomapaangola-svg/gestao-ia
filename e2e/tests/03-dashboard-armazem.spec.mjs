import { test, expect } from '@playwright/test';
import { admin, evidencia, clienteComo, entrarNaUI, criarUtilizador } from '../ajudas.mjs';

test.describe.configure({ mode: 'serial' });

const PRODUTO = 'Produto Painel';
let mailDono;
let mailCaixa;
let mailArm;
let lojaId;
let produtoId;
let armLoja;
let armCasa;
let clienteId;

function kz(texto) {
  const limpo = [...(texto ?? '')].filter((c) => '0123456789,'.includes(c)).join('').replace(',', '.');
  return Number(limpo);
}

async function cartao(page, titulo) {
  const t = await page.locator('p', { hasText: titulo }).first().locator('xpath=following-sibling::p').first().textContent();
  return kz(t);
}

async function linhaDetalhe(page, titulo) {
  const t = await page.locator('dt', { hasText: titulo }).first().locator('xpath=following-sibling::dd').first().textContent();
  return t ?? '';
}

async function stock() {
  const { data, error } = await admin.from('stock_armazem').select('armazem_id, quantidade').eq('loja_id', lojaId).eq('produto_id', produtoId);
  if (error) throw error;
  const m = {};
  for (const s of data) m[s.armazem_id] = Number(s.quantidade);
  const loja = m[armLoja] ?? 0;
  const casa = m[armCasa] ?? 0;
  return { loja, casa, total: loja + casa };
}

test('preparar loja com tres papeis e duas vendas conhecidas', async ({}, info) => {
  const t = Date.now();
  mailDono = `e2e-p-dono-${info.project.name}-${t}@teste.local`;
  mailCaixa = `e2e-p-caixa-${info.project.name}-${t}@teste.local`;
  mailArm = `e2e-p-arm-${info.project.name}-${t}@teste.local`;
  const idDono = await criarUtilizador(mailDono);
  const idCaixa = await criarUtilizador(mailCaixa);
  const idArm = await criarUtilizador(mailArm);
  const { data: loja, error } = await admin.from('lojas').insert({ nome: 'Loja Painel E2E', dono_id: idDono }).select('id').single();
  expect(error).toBeNull();
  lojaId = loja.id;
  await admin.from('membros').insert([
    { loja_id: lojaId, user_id: idCaixa, papel: 'caixa' },
    { loja_id: lojaId, user_id: idArm, papel: 'armazem' },
  ]);
  const { data: arm } = await admin.from('armazens').select('id, nome').eq('loja_id', lojaId);
  armLoja = arm.find((a) => a.nome === 'Loja').id;
  armCasa = arm.find((a) => a.nome === 'Casa').id;
  const { data: prod } = await admin.from('produtos').insert({ loja_id: lojaId, nome: PRODUTO, unidade: 'pcs', preco_custo: 60, preco_venda: 100, ativo: true }).select('id').single();
  produtoId = prod.id;
  await admin.from('stock_armazem').insert({ produto_id: produtoId, armazem_id: armLoja, loja_id: lojaId, quantidade: 10 });
  const { data: cli } = await admin.from('clientes').insert({ loja_id: lojaId, nome: 'Cliente Painel' }).select('id').single();
  clienteId = cli.id;

  const dono = await clienteComo(mailDono);
  const itens = (q) => [{ produto_id: produtoId, armazem_id: armLoja, quantidade: q }];
  const v1 = await dono.rpc('confirmar_venda', { p_loja: lojaId, p_itens: itens(3), p_pagamentos: [{ metodo: 'dinheiro', valor: 300 }] });
  expect(v1.error).toBeNull();
  const v2 = await dono.rpc('confirmar_venda', { p_loja: lojaId, p_itens: itens(1), p_pagamentos: [{ metodo: 'fiado', valor: 100 }], p_cliente: clienteId });
  expect(v2.error).toBeNull();
  const s = await stock();
  evidencia(info, 'preparacao do painel', 'duas vendas (300 em dinheiro e 100 a fiado); stock 6', JSON.stringify(s));
  expect(s.total).toBe(6);
});

test('Dashboard do Dono mostra Vendas, Lucro e Caixa e os detalhes em Ver mais', async ({ page }, info) => {
  await entrarNaUI(page, mailDono);
  await page.goto('/');
  const vendas = await cartao(page, 'Vendas de Hoje');
  const lucro = await cartao(page, 'Lucro de Hoje');
  const caixa = await cartao(page, 'Caixa');
  await page.getByRole('button', { name: 'Ver mais' }).click();
  const aReceber = kz(await linhaDetalhe(page, 'Total a receber'));
  const clientes = kz(await linhaDetalhe(page, 'Pagamentos de Clientes'));
  const estadoCaixa = (await linhaDetalhe(page, 'Caixa de hoje')).trim();
  const visaoMes = await page.getByText('Visão do Mês').count();
  evidencia(info, 'dashboard do dono', 'vendas 400, lucro 160 (400 menos custo 240), caixa 300, a receber 100, pagamentos de clientes 0, caixa Aberto, Visao do Mes visivel', JSON.stringify({ vendas, lucro, caixa, aReceber, clientes, estadoCaixa, visaoMes }));
  expect(vendas).toBe(400);
  expect(lucro).toBe(160);
  expect(caixa).toBe(300);
  expect(aReceber).toBe(100);
  expect(clientes).toBe(0);
  expect(estadoCaixa).toBe('Aberto');
  expect(visaoMes).toBeGreaterThan(0);
});

test('Dashboard do Caixa nao mostra lucro nem Visao do Mes', async ({ page }, info) => {
  await entrarNaUI(page, mailCaixa);
  await page.goto('/');
  const vendas = await cartao(page, 'Vendas de Hoje');
  const caixa = await cartao(page, 'Caixa');
  const lucro = await page.getByText('Lucro de Hoje').count();
  const visao = await page.getByText('Visão do Mês').count();
  const top = await page.getByText('Top Produtos por Lucro').count();
  evidencia(info, 'dashboard do caixa', 'vendas 400 e caixa 300; sem Lucro de Hoje, Visao do Mes e Top Produtos', JSON.stringify({ vendas, caixa, lucro, visao, top }));
  expect(vendas).toBe(400);
  expect(caixa).toBe(300);
  expect(lucro).toBe(0);
  expect(visao).toBe(0);
  expect(top).toBe(0);
});

test('Armazem ve o Inicio do Caixa sem lucro nem Nova venda e atua em Mercadorias: transfere e edita pela interface', async ({ page }, info) => {
  await entrarNaUI(page, mailArm);
  await page.goto('/');
  expect(new URL(page.url()).pathname).toBe('/');
  const vendasArm = await cartao(page, 'Vendas de Hoje');
  const caixaArm = await cartao(page, 'Caixa');
  const lucroArm = await page.getByText('Lucro de Hoje').count();
  const visaoArm = await page.getByText('Visão do Mês').count();
  const topArm = await page.getByText('Top Produtos por Lucro').count();
  const novaVenda = await page.getByText('Nova venda').count();
  evidencia(info, 'inicio do armazem', 'vendas 400 e caixa 300; sem Lucro de Hoje, Visao do Mes, Top Produtos nem Nova venda', JSON.stringify({ vendasArm, caixaArm, lucroArm, visaoArm, topArm, novaVenda }));
  expect(vendasArm).toBe(400);
  expect(caixaArm).toBe(300);
  expect(lucroArm).toBe(0);
  expect(visaoArm).toBe(0);
  expect(topArm).toBe(0);
  expect(novaVenda).toBe(0);

  await page.goto('/alertas');
  await expect(page.getByRole('heading', { name: 'Alertas', exact: true })).toBeVisible();
  const semVendas = await page.getByText('Vendas de Hoje').count();
  expect(semVendas).toBe(0);

  await page.goto('/caixa');
  const caixaVisivel = await page.getByRole('heading', { name: 'Caixa de Hoje' }).count();
  await page.goto('/vendas');
  const vendasVisivel = await page.getByText('Escolha produtos').count();
  evidencia(info, 'armazem sem Caixa nem Vendas', 'sem ecra Caixa de Hoje nem ecra de venda', JSON.stringify({ caixa: caixaVisivel, vendas: vendasVisivel }));
  expect(caixaVisivel).toBe(0);
  expect(vendasVisivel).toBe(0);

  await page.goto('/mercadorias/gerir');
  await page.getByRole('link', { name: PRODUTO }).click();
  await page.locator('select[name=origem]').selectOption({ label: 'Loja (6)' });
  await page.locator('select[name=destino]').selectOption({ label: 'Casa' });
  await page.locator('input[name=quantidade]').fill('999');
  await page.getByRole('button', { name: 'Transferir' }).click();
  await expect(page.getByText('Stock insuficiente no armazém de origem.')).toBeVisible();
  const semAlteracao = await stock();

  await page.locator('select[name=origem]').selectOption({ label: 'Loja (6)' });
  await page.locator('select[name=destino]').selectOption({ label: 'Casa' });
  await page.locator('input[name=quantidade]').fill('2');
  await page.getByRole('button', { name: 'Transferir' }).click();
  await expect(page.locator('.gia-toast', { hasText: 'Transferência registada.' })).toBeVisible();
  const depois = await stock();

  await page.locator('input[name=preco]').fill('120');
  await page.getByRole('button', { name: 'Guardar' }).click();
  await expect(page.locator('.gia-toast', { hasText: 'Produto atualizado.' })).toBeVisible();
  const { data: prod } = await admin.from('produtos').select('preco_venda, preco_custo').eq('id', produtoId).single();
  evidencia(info, 'gerir mercadorias como armazem', 'excesso recusado sem alterar stock; transferencia 6 -> Loja 4 e Casa 2, total 6; preco 120 com custo 60 intacto', JSON.stringify({ semAlteracao, depois, preco: Number(prod.preco_venda), custo: Number(prod.preco_custo) }));
  expect(semAlteracao).toEqual({ loja: 6, casa: 0, total: 6 });
  expect(depois).toEqual({ loja: 4, casa: 2, total: 6 });
  expect(Number(prod.preco_venda)).toBe(120);
  expect(Number(prod.preco_custo)).toBe(60);
});
