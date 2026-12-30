import fs from 'node:fs';
import { test, expect } from '@playwright/test';
import { createClient } from '@supabase/supabase-js';

const URL_SB = process.env.NEXT_PUBLIC_SUPABASE_URL;
const ANON = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
const SERVICO = process.env.SUPABASE_SECRET_KEY;
const SENHA = 'Senha-Teste-12345';
const admin = createClient(URL_SB, SERVICO, { auth: { persistSession: false } });

test.describe.configure({ mode: 'serial' });

let email;
let lojaId;
let uidDono;
const NOME_PRODUTO = 'Produto E2E';

function evidencia(info, passo, esperado, observado) {
  fs.mkdirSync('evidencias', { recursive: true });
  const linha = {
    ambiente: 'CI com Supabase local isolado, dados ficticios',
    commit: process.env.GITHUB_SHA ?? 'local',
    projeto: info.project.name,
    passo,
    esperado,
    observado,
  };
  fs.appendFileSync('evidencias/evidencias.jsonl', JSON.stringify(linha) + String.fromCharCode(10));
}

async function stockPorArmazem(loja) {
  const { data: st, error: e1 } = await admin.from('stock_armazem').select('quantidade, armazem_id').eq('loja_id', loja);
  if (e1) throw e1;
  const { data: ar, error: e2 } = await admin.from('armazens').select('id, nome').eq('loja_id', loja);
  if (e2) throw e2;
  return st.map((s) => ({ armazem: ar.find((a) => a.id === s.armazem_id)?.nome, quantidade: Number(s.quantidade), armazem_id: s.armazem_id }));
}

async function clienteComo(mail) {
  const c = createClient(URL_SB, ANON, { auth: { persistSession: false } });
  const { error } = await c.auth.signInWithPassword({ email: mail, password: SENHA });
  if (error) throw error;
  return c;
}

async function entrarNaUI(page, mail) {
  await page.context().clearCookies();
  await page.goto('/login');
  await page.locator('input[name=email]').fill(mail);
  await page.locator('input[name=password]').fill(SENHA);
  await page.getByRole('button', { name: 'Entrar' }).click();
  await page.waitForURL((u) => u.pathname !== '/login');
  // Sessao Q: fecha o modal do criador para nao bloquear os cliques seguintes.
  const modal = page.getByRole('dialog', { name: 'Criador do Gestão IA' });
  try {
    await modal.waitFor({ state: 'visible', timeout: 3000 });
    await modal.getByRole('button', { name: 'Fechar' }).click();
    await modal.waitFor({ state: 'hidden' });
  } catch {
    // sem modal (por exemplo, utilizador ainda sem loja): segue
  }
}

test('registo publico fechado', async ({ page }, info) => {
  await page.context().clearCookies();
  await page.goto('/registo');
  await page.waitForURL('**/login');
  const criar = await page.getByText('Criar conta').count();
  evidencia(info, 'registo fechado', '/registo redireciona para /login e nao ha Criar conta', `url=${new URL(page.url()).pathname}; criar conta visivel: ${criar}`);
  expect(criar).toBe(0);
});

test('conta criada pelo administrador entra e abre a criacao da loja', async ({ page }, info) => {
  email = `e2e-${info.project.name}-${Date.now()}@teste.local`;
  const { data, error } = await admin.auth.admin.createUser({ email, password: SENHA, email_confirm: true });
  expect(error).toBeNull();
  uidDono = data.user.id;
  await entrarNaUI(page, email);
  await page.waitForURL('**/loja/nova');
  evidencia(info, 'conta do administrador', 'entra e e redirecionada para /loja/nova', 'redirecionada');
  expect(uidDono).toBeTruthy();
});

test('criar loja cria os dois armazens por defeito', async ({ page }, info) => {
  await entrarNaUI(page, email);
  await page.goto('/loja/nova');
  await page.locator('input[name=nome]').fill('Loja E2E');
  await page.getByRole('button', { name: 'Criar loja' }).click();
  await page.waitForURL((u) => u.pathname !== '/loja/nova');
  const { data: lojas, error } = await admin.from('lojas').select('id, nome').eq('dono_id', uidDono);
  expect(error).toBeNull();
  expect(lojas).toHaveLength(1);
  lojaId = lojas[0].id;
  const { data: armazens } = await admin.from('armazens').select('nome').eq('loja_id', lojaId);
  const nomes = armazens.map((a) => a.nome).sort();
  evidencia(info, 'criar loja', 'armazens Casa e Loja', nomes.join(','));
  expect(nomes).toEqual(['Casa', 'Loja']);
});

test('entrada de mercadoria no armazem por defeito', async ({ page }, info) => {
  await entrarNaUI(page, email);
  await page.goto('/mercadorias/entrada');
  await page.locator('#produto').selectOption('__novo__');
  await page.locator('input[name=nome]').fill(NOME_PRODUTO);
  await page.locator('input[name=quantidade]').fill('10');
  await page.locator('input[name=custo]').fill('60');
  await page.locator('input[name=venda]').fill('100');
  await page.getByRole('button', { name: 'Continuar' }).click();
  await page.getByRole('button', { name: 'Confirmar' }).click();
  await page.waitForURL((u) => u.pathname === '/mercadorias');
  const linhas = await stockPorArmazem(lojaId);
  evidencia(info, 'entrada 1', '1 linha de stock com 10', JSON.stringify(linhas.map((l) => [l.armazem, l.quantidade])));
  expect(linhas).toHaveLength(1);
  expect(linhas[0].quantidade).toBe(10);
});

test('entrada do mesmo produto no segundo armazem', async ({ page }, info) => {
  await entrarNaUI(page, email);
  await page.goto('/mercadorias/entrada');
  await page.locator('#produto').selectOption({ label: `${NOME_PRODUTO} (pcs)` });
  await page.locator('input[name=quantidade]').fill('5');
  await page.locator('input[name=custo]').fill('60');
  await page.getByRole('button', { name: 'Continuar' }).click();
  await page.locator('div.flex.gap-2 > button').nth(1).click();
  await page.getByRole('button', { name: 'Confirmar' }).click();
  await page.waitForURL((u) => u.pathname === '/mercadorias');
  const linhas = await stockPorArmazem(lojaId);
  const total = linhas.reduce((s, l) => s + l.quantidade, 0);
  evidencia(info, 'stock por armazem', 'Loja/Casa com 10 e 5, total 15', JSON.stringify(linhas.map((l) => [l.armazem, l.quantidade])));
  expect(linhas).toHaveLength(2);
  expect(linhas.map((l) => l.quantidade).sort((a, b) => a - b)).toEqual([5, 10]);
  expect(new Set(linhas.map((l) => l.armazem_id)).size).toBe(2);
  expect(total).toBe(15);
});

test('isolamento entre lojas e permissoes por papel', async ({ page }, info) => {
  const mailB = `e2e-b-${info.project.name}-${Date.now()}@teste.local`;
  const mailCaixa = `e2e-c-${info.project.name}-${Date.now()}@teste.local`;
  const mailArm = `e2e-a-${info.project.name}-${Date.now()}@teste.local`;
  const ids = {};
  for (const m of [mailB, mailCaixa, mailArm]) {
    const { data, error } = await admin.auth.admin.createUser({ email: m, password: SENHA, email_confirm: true });
    expect(error).toBeNull();
    ids[m] = data.user.id;
  }
  const { data: lojaB, error: eB } = await admin.from('lojas').insert({ nome: 'Loja B E2E', dono_id: ids[mailB] }).select('id').single();
  expect(eB).toBeNull();
  await admin.from('produtos').insert({ loja_id: lojaB.id, nome: 'Produto da loja B', unidade: 'pcs', preco_custo: 1, preco_venda: 2, ativo: true });
  await admin.from('membros').insert([
    { loja_id: lojaId, user_id: ids[mailCaixa], papel: 'caixa' },
    { loja_id: lojaId, user_id: ids[mailArm], papel: 'armazem' },
  ]);

  const dono = await clienteComo(email);
  const { data: vistas } = await dono.from('lojas').select('id');
  const { data: prodB } = await dono.from('produtos').select('id').eq('loja_id', lojaB.id);
  const { error: caixaB } = await dono.rpc('caixa_resumo', { p_loja: lojaB.id });
  evidencia(info, 'isolamento', 'dono da loja A so ve a loja A, 0 produtos e Caixa recusado na loja B', `lojas=${vistas.length}; produtosB=${prodB.length}; caixaB=${caixaB ? 'recusado' : 'ACEITE'}`);
  expect(vistas.map((l) => l.id)).toEqual([lojaId]);
  expect(prodB).toHaveLength(0);
  expect(caixaB).not.toBeNull();

  const agora = new Date().toISOString();
  const { error: relDono } = await dono.rpc('relatorio_mes', { p_loja: lojaId, p_agora: agora });
  expect(relDono).toBeNull();

  const caixa = await clienteComo(mailCaixa);
  const { error: relCaixa } = await caixa.rpc('relatorio_mes', { p_loja: lojaId, p_agora: agora });
  const { data: dash } = await caixa.rpc('dashboard_resumo', { p_loja: lojaId, p_agora: agora });
  const lucroCaixa = Array.isArray(dash) ? dash[0]?.lucro_hoje : dash?.lucro_hoje;
  evidencia(info, 'caixa nao ve lucro', 'relatorio_mes recusado e lucro_hoje nulo', `relatorio=${relCaixa ? 'recusado' : 'ACEITE'}; lucro_hoje=${lucroCaixa}`);
  expect(relCaixa).not.toBeNull();
  expect(lucroCaixa ?? null).toBeNull();

  const arm = await clienteComo(mailArm);
  const { error: caixaArm } = await arm.rpc('caixa_resumo', { p_loja: lojaId });
  evidencia(info, 'armazem sem Caixa', 'caixa_resumo recusado ao Armazem', caixaArm ? 'recusado' : 'ACEITE');
  expect(caixaArm).not.toBeNull();

  await entrarNaUI(page, mailCaixa);
  await page.goto('/mercadorias/entrada');
  const vistaEntrada = await page.getByRole('heading', { name: 'Entrada de mercadoria' }).count();
  evidencia(info, 'caixa sem Mercadorias na UI', 'sem acesso a /mercadorias/entrada', `titulo visivel: ${vistaEntrada}`);
  expect(vistaEntrada).toBe(0);
});
