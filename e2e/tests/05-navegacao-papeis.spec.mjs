import { test, expect } from '@playwright/test';
import { admin, evidencia, entrarNaUI, criarUtilizador } from '../ajudas.mjs';

test.describe.configure({ mode: 'serial' });

let mailDono;
let mailCaixa;
let mailArm;
let lojaId;

const largo = (page) => (page.viewportSize()?.width ?? 0) >= 768;
const menu = (page) => page.getByRole('navigation', { name: largo(page) ? 'Menu lateral' : 'Principal' });
const ligacao = (alvo, nome) => alvo.getByRole('link', { name: new RegExp(`^${nome}`) });

async function verMenu(page, visiveis, ausentes) {
  const m = menu(page);
  for (const n of visiveis) await expect(ligacao(m, n), `menu deve ter ${n}`).toHaveCount(1);
  for (const n of ausentes) await expect(ligacao(m, n), `menu nao deve ter ${n}`).toHaveCount(0);
  await expect(m.getByRole('button', { name: /^Mais/ }), 'botao Mais so na barra do telemovel').toHaveCount(largo(page) ? 0 : 1);
}

// Telemovel: abre o BottomSheet do Mais. Ecra largo: a barra lateral e a area do Mais.
async function areaMais(page) {
  if (largo(page)) return menu(page);
  await menu(page).getByRole('button', { name: /^Mais/ }).click();
  const folha = page.getByRole('dialog', { name: 'Mais' });
  await expect(folha).toBeVisible();
  return folha;
}

async function bloqueada(page, rota, destino) {
  await page.goto(rota);
  expect(new URL(page.url()).pathname, `${rota} deve ser bloqueada`).toBe(destino);
}

test('preparar loja de teste com tres papeis', async ({}, info) => {
  const t = Date.now();
  mailDono = `e2e-n-dono-${info.project.name}-${t}@teste.local`;
  mailCaixa = `e2e-n-caixa-${info.project.name}-${t}@teste.local`;
  mailArm = `e2e-n-arm-${info.project.name}-${t}@teste.local`;
  const idDono = await criarUtilizador(mailDono);
  const idCaixa = await criarUtilizador(mailCaixa);
  const idArm = await criarUtilizador(mailArm);
  const { data: loja, error } = await admin.from('lojas').insert({ nome: 'Loja Navegacao E2E', dono_id: idDono }).select('id').single();
  expect(error).toBeNull();
  lojaId = loja.id;
  await admin.from('membros').insert([
    { loja_id: lojaId, user_id: idCaixa, papel: 'caixa' },
    { loja_id: lojaId, user_id: idArm, papel: 'armazem' },
  ]);
  const { data: arm } = await admin.from('armazens').select('id, nome').eq('loja_id', lojaId);
  const armLoja = arm.find((a) => a.nome === 'Loja').id;
  const { data: prod } = await admin.from('produtos').insert({ loja_id: lojaId, nome: 'Produto Alerta', unidade: 'pcs', preco_custo: 60, preco_venda: 100, ativo: true }).select('id').single();
  await admin.from('stock_armazem').insert({ produto_id: prod.id, armazem_id: armLoja, loja_id: lojaId, quantidade: 0 });
  evidencia(info, 'preparacao da navegacao', 'loja de teste com Dono, Caixa e Armazem e um produto sem stock', JSON.stringify({ lojaId }));
});

test('Dono: menu, engrenagem e Mais em quadrados, sem Terminar sessao', async ({ page }, info) => {
  await entrarNaUI(page, mailDono);
  await page.goto('/');
  const visiveis = largo(page) ? ['Início', 'Vendas', 'Mercadorias', 'Caixa', 'Relatórios', 'Clientes', 'Funcionários'] : ['Início', 'Vendas', 'Mercadorias'];
  const ausentes = largo(page) ? ['Mais', 'Alertas'] : ['Caixa', 'Relatórios', 'Clientes', 'Funcionários', 'Alertas'];
  await verMenu(page, visiveis, ausentes);
  const engrenagem = await page.getByRole('banner').getByRole('link', { name: 'Definições' }).count();
  expect(engrenagem).toBe(1);
  await expect(page.getByRole('button', { name: /Terminar sessão/ })).toHaveCount(0);

  const area = await areaMais(page);
  if (largo(page)) {
    for (const g of ['Operação', 'Pessoas']) await expect(area.getByRole('heading', { name: g })).toBeVisible();
  } else {
    const nomes = (await area.getByRole('link').allInnerTexts()).map((t) => t.trim());
    expect(nomes).toEqual(['Caixa', 'Clientes', 'Relatórios', 'Funcionários']);
    const quadrados = await area.getByRole('link').evaluateAll((els) =>
      els.map((e) => {
        const r = e.getBoundingClientRect();
        return { topo: Math.round(r.top), largura: Math.round(r.width), altura: Math.round(r.height) };
      }),
    );
    expect(new Set(quadrados.slice(0, 3).map((q) => q.topo)).size).toBe(1);
    expect(quadrados[3].topo).toBeGreaterThan(quadrados[0].topo);
    for (const q of quadrados) expect(Math.abs(q.largura - q.altura)).toBeLessThanOrEqual(2);
    await expect(area.getByRole('heading', { name: 'Operação' })).toHaveCount(0);
    await expect(area.getByRole('button', { name: 'Fechar Mais', exact: true })).toBeVisible();
  }
  await expect(area.getByRole('button', { name: /Terminar sessão/ })).toHaveCount(0);
  evidencia(info, 'navegacao do dono', 'barra Inicio, Vendas, Mercadorias, Mais; quadrados Caixa, Clientes, Relatorios, Funcionarios em fila de tres; engrenagem; sem Terminar sessao fora de Definicoes', JSON.stringify({ engrenagem, largo: largo(page) }));
});

test('Mais abre um BottomSheet, esconde a barra e desce com o botao', async ({ page }, info) => {
  test.skip(largo(page), 'o BottomSheet existe so no telemovel');
  await entrarNaUI(page, mailDono);
  await page.goto('/');
  const barra = menu(page);
  await barra.getByRole('button', { name: /^Mais/ }).click();
  const folha = page.getByRole('dialog', { name: 'Mais' });
  await expect(folha).toBeVisible();
  await expect(barra).toBeHidden();

  await page.getByRole('button', { name: 'Fechar Mais', exact: true }).click();
  await expect(folha).toBeHidden();
  await expect(barra).toBeVisible();

  await barra.getByRole('button', { name: /^Mais/ }).click();
  await ligacao(folha, 'Caixa').click();
  await page.waitForURL('**/caixa');
  await expect(folha).toBeHidden();
  await expect(barra).toBeVisible();
  evidencia(info, 'bottomsheet do Mais', 'abre, esconde a barra, desce com o botao e fecha ao escolher um item', 'ok');
});

test('Terminar sessao so em Definicoes: botao vermelho com confirmacao e sem Funcionarios', async ({ page }, info) => {
  await entrarNaUI(page, mailDono);
  await page.goto('/definicoes');
  const principal = page.getByRole('main');
  await expect(principal.getByRole('link', { name: /^Funcionários/ })).toHaveCount(0);
  await expect(page.getByText('Utilizadores')).toHaveCount(0);
  const botao = principal.getByRole('button', { name: /Terminar sessão/ });
  await expect(botao).toHaveClass(/bg-vermelho/);

  await botao.click();
  const modal = page.getByRole('alertdialog', { name: 'Terminar sessão?' });
  await expect(modal).toBeVisible();
  await modal.getByRole('button', { name: 'Cancelar' }).click();
  await expect(modal).toBeHidden();
  expect(new URL(page.url()).pathname).toBe('/definicoes');

  await botao.click();
  await modal.getByRole('button', { name: 'Terminar sessão' }).click();
  await page.waitForURL((u) => u.pathname === '/login');
  evidencia(info, 'terminar sessao', 'botao vermelho em Definicoes; modal de confirmacao; cancelar mantem a sessao; confirmar sai', 'ok');
});

test('Caixa: barra curta, Mais com Caixa, Clientes e Entrada e sem engrenagem', async ({ page }, info) => {
  await entrarNaUI(page, mailCaixa);
  await page.goto('/');
  const visiveis = largo(page) ? ['Início', 'Vendas', 'Caixa', 'Clientes', 'Entrada'] : ['Início', 'Vendas'];
  const ausentes = ['Mercadorias', 'Relatórios', 'Funcionários', 'Alertas', 'Definições'];
  await verMenu(page, visiveis, ausentes);
  const engrenagem = await page.getByRole('link', { name: 'Definições' }).count();
  expect(engrenagem).toBe(0);

  const area = await areaMais(page);
  if (!largo(page)) {
    const nomes = (await area.getByRole('link').allInnerTexts()).map((t) => t.trim());
    expect(nomes).toEqual(['Caixa', 'Clientes', 'Entrada']);
  }
  for (const n of ['Caixa', 'Clientes', 'Entrada']) await expect(ligacao(area, n)).toHaveCount(1);
  for (const n of ['Relatórios', 'Mercadorias', 'Funcionários', 'Definições']) await expect(ligacao(area, n)).toHaveCount(0);
  const sair = area.getByRole('button', { name: /Terminar sessão/ });
  await expect(sair).toBeVisible();
  await expect(sair).toHaveClass(/bg-vermelho/);
  await sair.click();
  await expect(page.getByRole('alertdialog', { name: 'Terminar sessão?' })).toBeVisible();
  evidencia(info, 'navegacao do caixa', 'barra Inicio, Vendas, Mais; quadrados Caixa, Clientes e Entrada; sem engrenagem; Terminar sessao vermelho com confirmacao', JSON.stringify({ engrenagem }));
});

test('Armazem: entra em Inicio, tem Mercadorias e Alertas e Mais com Entrada e Terminar sessao', async ({ page }, info) => {
  await entrarNaUI(page, mailArm);
  await page.goto('/');
  expect(new URL(page.url()).pathname).toBe('/');
  await verMenu(page, ['Início', 'Mercadorias', 'Alertas'], ['Vendas', 'Caixa', 'Clientes', 'Relatórios', 'Funcionários', 'Definições']);
  await expect(page.getByText('Nova venda')).toHaveCount(0);
  const engrenagem = await page.getByRole('banner').getByRole('link', { name: 'Definições' }).count();
  expect(engrenagem).toBe(0);

  const area = await areaMais(page);
  if (!largo(page)) await expect(area.getByRole('link')).toHaveCount(1);
  await expect(ligacao(area, 'Entrada')).toHaveCount(1);
  await expect(area.getByRole('button', { name: /Terminar sessão/ })).toBeVisible();

  await page.goto('/alertas');
  await expect(page.getByRole('heading', { name: 'Alertas' })).toBeVisible();
  await expect(page.getByRole('main').getByText('Produto Alerta')).toBeVisible();
  const texto = await page.getByRole('main').innerText();
  expect(/Kz|Lucro|Venda|Cliente/i.test(texto)).toBe(false);
  evidencia(info, 'navegacao do armazem', 'entra em Inicio; barra Inicio, Mercadorias, Alertas, Mais; sem Nova venda; Mais com Entrada; Alertas sem Kz, lucro, venda nem cliente', JSON.stringify({ engrenagem, semDinheiro: !/Kz|Lucro|Venda|Cliente/i.test(texto) }));
});

test('Caixa abre enderecos escritos a mao: todos bloqueados', async ({ page }, info) => {
  await entrarNaUI(page, mailCaixa);
  const rotas = ['/mercadorias', '/relatorios', '/definicoes', '/definicoes/utilizadores', '/alertas'];
  for (const r of rotas) await bloqueada(page, r, '/');
  evidencia(info, 'acesso por endereco do caixa', 'Mercadorias, Relatorios, Definicoes, Funcionarios e Alertas bloqueados', JSON.stringify(rotas));
});

test('Armazem abre enderecos escritos a mao: todos bloqueados', async ({ page }, info) => {
  await entrarNaUI(page, mailArm);
  const rotas = ['/vendas', '/caixa', '/clientes', '/relatorios', '/definicoes', '/definicoes/utilizadores'];
  for (const r of rotas) await bloqueada(page, r, '/');
  evidencia(info, 'acesso por endereco do armazem', 'Vendas, Caixa, Clientes, Relatorios e Definicoes bloqueados; voltam ao Inicio', JSON.stringify(rotas));
});
