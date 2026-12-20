import { test, expect } from '@playwright/test';
import { admin, evidencia, clienteComo, entrarNaUI, criarUtilizador } from '../ajudas.mjs';

test.describe.configure({ mode: 'serial' });

const PRODUTO = 'Produto Venda';
let mailDono;
let mailCaixa;
let lojaId;
let produtoId;
let armLoja;
let armCasa;
let clienteId;

async function estado() {
  const [v, p, i, r, m] = await Promise.all([
    admin.from('vendas').select('total').eq('loja_id', lojaId),
    admin.from('pagamentos_venda').select('metodo, valor').eq('loja_id', lojaId),
    admin.from('itens_venda').select('quantidade, preco_unitario, custo_unitario').eq('loja_id', lojaId),
    admin.from('recebimentos_fiado').select('valor').eq('loja_id', lojaId),
    admin.from('caixa_movimentos').select('origem, metodo, tipo, valor').eq('loja_id', lojaId),
  ]);
  const soma = (linhas, f) => linhas.reduce((s, x) => s + Number(f(x)), 0);
  const fiado = p.data.filter((x) => x.metodo === 'fiado');
  return {
    vendasN: v.data.length,
    vendasTotal: soma(v.data, (x) => x.total),
    pagN: p.data.length,
    pagSoma: soma(p.data, (x) => x.valor),
    fiadoTotal: soma(fiado, (x) => x.valor),
    lucroItens: soma(i.data, (x) => x.quantidade * (x.preco_unitario - x.custo_unitario)),
    recN: r.data.length,
    recSoma: soma(r.data, (x) => x.valor),
    cmRecN: m.data.filter((x) => x.origem === 'recebimento_cliente').length,
    cmN: m.data.length,
  };
}

async function stock() {
  const { data, error } = await admin.from('stock_armazem').select('armazem_id, quantidade').eq('loja_id', lojaId).eq('produto_id', produtoId);
  if (error) throw error;
  const porArm = {};
  for (const s of data) porArm[s.armazem_id] = Number(s.quantidade);
  const loja = porArm[armLoja] ?? 0;
  const casa = porArm[armCasa] ?? 0;
  return { loja, casa, total: loja + casa };
}

// Fluxo de 4 telas: produto, quantidade, ate ao inicio do pagamento.
async function escolherQuantidade(page, qtd) {
  await page.getByRole('button', { name: PRODUTO }).first().click();
  await page.getByRole('button', { name: 'Continuar (1)' }).click();
  await page.getByRole('button', { name: `Editar quantidade de ${PRODUTO}` }).click();
  await page.locator('input[inputmode=numeric]').first().fill(String(qtd));
}

async function adicionar(page, qtd) {
  await page.goto('/vendas');
  await escolherQuantidade(page, qtd);
  await page.getByRole('button', { name: 'Continuar para pagamento' }).click();
}

const modo = (page, nome) => page.getByRole('button', { name: nome, exact: true });
const campoPag = (page, rotulo) => page.locator('label', { hasText: rotulo }).locator('input');

test('preparar loja de teste com produto, stock e cliente', async ({}, info) => {
  const t = Date.now();
  mailDono = `e2e-v-dono-${info.project.name}-${t}@teste.local`;
  mailCaixa = `e2e-v-caixa-${info.project.name}-${t}@teste.local`;
  const idDono = await criarUtilizador(mailDono);
  const idCaixa = await criarUtilizador(mailCaixa);
  const { data: loja, error } = await admin.from('lojas').insert({ nome: 'Loja Vendas E2E', dono_id: idDono }).select('id').single();
  expect(error).toBeNull();
  lojaId = loja.id;
  await admin.from('membros').insert({ loja_id: lojaId, user_id: idCaixa, papel: 'caixa' });
  const { data: arm } = await admin.from('armazens').select('id, nome').eq('loja_id', lojaId);
  armLoja = arm.find((a) => a.nome === 'Loja').id;
  armCasa = arm.find((a) => a.nome === 'Casa').id;
  const { data: prod, error: ep } = await admin.from('produtos').insert({ loja_id: lojaId, nome: PRODUTO, unidade: 'pcs', preco_custo: 60, preco_venda: 100, ativo: true }).select('id').single();
  expect(ep).toBeNull();
  produtoId = prod.id;
  await admin.from('stock_armazem').insert({ produto_id: produtoId, armazem_id: armLoja, loja_id: lojaId, quantidade: 20 });
  const { data: cli } = await admin.from('clientes').insert({ loja_id: lojaId, nome: 'Cliente E2E' }).select('id').single();
  clienteId = cli.id;
  const s = await stock();
  evidencia(info, 'preparacao', 'produto 60/100 com 20 em Loja e 0 em Casa', JSON.stringify(s));
  expect(s).toEqual({ loja: 20, casa: 0, total: 20 });
});

test('venda com pagamento dividido e troco', async ({ page }, info) => {
  test.setTimeout(120000);
  await entrarNaUI(page, mailDono);
  await adicionar(page, 3);
  await modo(page, 'Dinheiro').click();
  await modo(page, 'TPA').click();
  await campoPag(page, 'Dinheiro').fill('200');
  await campoPag(page, 'TPA').fill('100');
  await campoPag(page, 'Recebido').fill('250');
  await page.getByRole('button', { name: 'Rever venda' }).click();
  await page.getByRole('button', { name: 'Confirmar venda' }).click();
  await expect(page.getByText('Venda confirmada')).toBeVisible();
  await expect.poll(async () => (await estado()).vendasN).toBe(1);
  const e = await estado();
  const { data: mov } = await admin.from('caixa_movimentos').select('metodo, valor').eq('loja_id', lojaId).eq('origem', 'venda');
  const dinheiro = mov.filter((m) => m.metodo === 'dinheiro').reduce((s, m) => s + Number(m.valor), 0);
  const tpa = mov.filter((m) => m.metodo === 'tpa').reduce((s, m) => s + Number(m.valor), 0);
  const s = await stock();
  evidencia(info, 'venda dividida com troco', 'total 300; dinheiro 200 (250 menos troco 50); TPA 100; stock 17', JSON.stringify({ total: e.vendasTotal, dinheiro, tpa, stock: s.total }));
  expect(e.vendasTotal).toBe(300);
  expect(dinheiro).toBe(200);
  expect(tpa).toBe(100);
  expect(s.total).toBe(17);
});

test('venda com fiado', async ({ page }, info) => {
  test.setTimeout(120000);
  await entrarNaUI(page, mailDono);
  await adicionar(page, 2);
  await modo(page, 'Dinheiro').click();
  await campoPag(page, 'Dinheiro').fill('50');
  await modo(page, 'Fiado').click();
  await page.getByLabel('Cliente', { exact: true }).selectOption({ label: 'Cliente E2E' });
  await page.getByRole('button', { name: 'Rever venda' }).click();
  await page.getByRole('button', { name: 'Confirmar venda' }).click();
  await expect(page.getByText('Venda confirmada')).toBeVisible();
  await expect.poll(async () => (await estado()).vendasN).toBe(2);
  const e = await estado();
  const s = await stock();
  evidencia(info, 'venda com fiado', 'vendas 500; fiado 150; falta 150; stock 15', JSON.stringify({ vendas: e.vendasTotal, fiado: e.fiadoTotal, falta: e.fiadoTotal - e.recSoma, stock: s.total }));
  expect(e.vendasTotal).toBe(500);
  expect(e.fiadoTotal).toBe(150);
  expect(s.total).toBe(15);
});

test('pagamento parcial reduz a divida e entra no caixa sem nova venda', async ({ page }, info) => {
  const antes = await estado();
  await entrarNaUI(page, mailDono);
  await page.goto(`/clientes/${clienteId}`);
  await page.locator('input[placeholder="Valor recebido"]').fill('100');
  await page.getByRole('button', { name: 'Registar pagamento' }).click();
  await expect.poll(async () => (await estado()).recN).toBe(1);
  const depois = await estado();
  evidencia(info, 'pagamento parcial', 'falta 150 -> 50; vendas, pagamentos de venda e lucro inalterados; recebimento e movimento de caixa +1', JSON.stringify({ antes, depois }));
  expect(antes.fiadoTotal - antes.recSoma).toBe(150);
  expect(depois.fiadoTotal - depois.recSoma).toBe(50);
  expect(depois.vendasN).toBe(antes.vendasN);
  expect(depois.vendasTotal).toBe(antes.vendasTotal);
  expect(depois.pagN).toBe(antes.pagN);
  expect(depois.pagSoma).toBe(antes.pagSoma);
  expect(depois.lucroItens).toBe(antes.lucroItens);
  expect(depois.cmRecN).toBe(antes.cmRecN + 1);
  expect(depois.cmN).toBe(antes.cmN + 1);
});

test('venda em espera retomada noutro aparelho sem duplicar', async ({ page, browser, baseURL }, info) => {
  test.setTimeout(150000);
  const antes = await estado();
  await entrarNaUI(page, mailDono);
  await page.goto('/vendas');
  await escolherQuantidade(page, 2);
  await page.getByRole('button', { name: 'Voltar' }).click();
  await page.getByRole('button', { name: 'Voltar' }).click();
  await page.getByRole('button', { name: 'Pôr em espera', exact: true }).click();
  await page.waitForURL((u) => u.pathname === '/');
  await page.goto('/vendas');
  await expect(page.getByRole('button', { name: 'Em espera (1)' })).toBeVisible();

  const ctxB = await browser.newContext({ baseURL });
  const pb = await ctxB.newPage();
  await entrarNaUI(pb, mailDono);
  await pb.goto('/vendas');
  await pb.getByRole('button', { name: 'Em espera (1)' }).click();
  await pb.locator('button.items-start').first().click();
  await pb.getByRole('button', { name: 'Continuar (1)' }).click();
  await pb.getByRole('button', { name: 'Continuar para pagamento' }).click();
  await modo(pb, 'Dinheiro').click();
  await pb.getByRole('button', { name: 'Rever venda' }).click();
  await pb.getByRole('button', { name: 'Confirmar venda' }).click();
  await expect(pb.getByText('Venda confirmada')).toBeVisible();
  await ctxB.close();

  await expect.poll(async () => (await estado()).vendasN).toBe(antes.vendasN + 1);
  await page.goto('/vendas');
  await expect(page.getByRole('button', { name: /^Em espera/ })).toHaveCount(0);
  const depois = await estado();
  const { data: rascunhos } = await admin.from('vendas_em_espera').select('resultado').eq('loja_id', lojaId);
  const concluidos = rascunhos.filter((d) => d.resultado !== null).length;
  const s = await stock();
  evidencia(info, 'venda em espera noutro aparelho', 'uma unica venda nova de 200; rascunho concluido; stock 13', JSON.stringify({ vendasNovas: depois.vendasN - antes.vendasN, totalNovo: depois.vendasTotal - antes.vendasTotal, concluidos, stock: s.total }));
  expect(depois.vendasN).toBe(antes.vendasN + 1);
  expect(depois.vendasTotal).toBe(antes.vendasTotal + 200);
  expect(concluidos).toBe(1);
  expect(s.total).toBe(13);
});

test('transferir stock entre armazens nao altera o total', async ({}, info) => {
  const antes = await stock();
  const dono = await clienteComo(mailDono);
  const { error } = await dono.rpc('transferir_stock', { p_produto: produtoId, p_origem: armLoja, p_destino: armCasa, p_quantidade: 4 });
  expect(error).toBeNull();
  const depois = await stock();
  const { error: excesso } = await dono.rpc('transferir_stock', { p_produto: produtoId, p_origem: armLoja, p_destino: armCasa, p_quantidade: 4000 });
  const caixa = await clienteComo(mailCaixa);
  const { error: negado } = await caixa.rpc('transferir_stock', { p_produto: produtoId, p_origem: armLoja, p_destino: armCasa, p_quantidade: 1 });
  const final = await stock();
  evidencia(info, 'transferencia de stock', 'Loja 13->9, Casa 0->4, total 13; excesso e Caixa recusados', JSON.stringify({ antes, depois, excesso: excesso ? 'recusado' : 'ACEITE', caixa: negado ? 'recusado' : 'ACEITE' }));
  expect(antes).toEqual({ loja: 13, casa: 0, total: 13 });
  expect(depois).toEqual({ loja: 9, casa: 4, total: 13 });
  expect(excesso).not.toBeNull();
  expect(negado).not.toBeNull();
  expect(final).toEqual(depois);
});

test('Caixa separa dinheiro, TPA e pagamentos de clientes; saida e fecho com diferenca', async ({ page }, info) => {
  const dono = await clienteComo(mailDono);
  const { data: r } = await dono.rpc('caixa_resumo', { p_loja: lojaId }).single();
  evidencia(info, 'caixa antes da saida', 'dinheiro 550 (200+50+100+200); TPA 100; transferencia 0; pagamentos de clientes 100', JSON.stringify({ dinheiro: Number(r.dinheiro_fisico), tpa: Number(r.tpa), transferencia: Number(r.transferencia), clientes: Number(r.pagamentos_clientes) }));
  expect(Number(r.dinheiro_fisico)).toBe(550);
  expect(Number(r.tpa)).toBe(100);
  expect(Number(r.transferencia)).toBe(0);
  expect(Number(r.pagamentos_clientes)).toBe(100);

  await entrarNaUI(page, mailDono);
  await page.goto('/caixa?modo=saida');
  await page.locator('input[name=valor]').fill('30');
  await page.locator('input[name=motivo]').fill('Transporte');
  await page.getByRole('button', { name: 'Confirmar saída' }).click();
  await expect.poll(async () => Number((await dono.rpc('caixa_resumo', { p_loja: lojaId }).single()).data?.dinheiro_fisico)).toBe(520);

  await page.goto('/caixa?modo=fecho');
  await page.locator('input[name=valor]').fill('500');
  await page.locator('input[name=motivo]').fill('Falta de troco');
  await page.getByRole('button', { name: 'Confirmar fecho' }).click();
  await expect(page.getByText('Fechado').first()).toBeVisible();
  const { data: fecho } = await admin.from('fecho_caixa').select('sistema_dinheiro, contado, diferenca, motivo').eq('loja_id', lojaId).is('reaberto_em', null).single();
  evidencia(info, 'fecho com diferenca', 'sistema 520, contado 500, diferenca -20, motivo registado', JSON.stringify({ sistema: Number(fecho.sistema_dinheiro), contado: Number(fecho.contado), diferenca: Number(fecho.diferenca), motivo: fecho.motivo }));
  expect(Number(fecho.sistema_dinheiro)).toBe(520);
  expect(Number(fecho.contado)).toBe(500);
  expect(Number(fecho.diferenca)).toBe(-20);
  expect(fecho.motivo).toBe('Falta de troco');
  const { error: aposFecho } = await dono.rpc('registar_saida', { p_loja: lojaId, p_valor: 5, p_motivo: 'Depois do fecho' });
  expect(aposFecho).not.toBeNull();
});

test('Dashboard e Relatorios com valores conhecidos', async ({ page }, info) => {
  const dono = await clienteComo(mailDono);
  const agora = new Date().toISOString();
  const { data: rel, error: e1 } = await dono.rpc('relatorio_mes', { p_loja: lojaId, p_agora: agora }).single();
  expect(e1).toBeNull();
  const { data: dash, error: e2 } = await dono.rpc('dashboard_resumo', { p_loja: lojaId, p_agora: agora }).single();
  expect(e2).toBeNull();
  const { data: aReceber } = await dono.rpc('total_a_receber', { p_loja: lojaId });
  const obs = { vendas: Number(rel.vendas), custo: Number(rel.custo), despesas: Number(rel.despesas), lucro: Number(rel.lucro), vendasHoje: Number(dash.vendas_hoje), caixa: Number(dash.caixa), aReceber: Number(aReceber) };
  evidencia(info, 'dashboard e relatorios', 'vendas 700, custo 420, despesas 30, lucro 250, caixa 520, a receber 50 (pagamento parcial nao aumenta vendas nem lucro)', JSON.stringify(obs));
  expect(obs).toEqual({ vendas: 700, custo: 420, despesas: 30, lucro: 250, vendasHoje: 700, caixa: 520, aReceber: 50 });
  await entrarNaUI(page, mailDono);
  for (const caminho of ['/', '/relatorios']) {
    const resposta = await page.goto(caminho);
    expect(resposta.status()).toBeLessThan(400);
    await expect(page.getByText('Application error')).toHaveCount(0);
  }
});

test('so o Dono reabre o caixa e o historico guarda os dois fechos', async ({ page }, info) => {
  const caixa = await clienteComo(mailCaixa);
  const { data: fecho } = await admin.from('fecho_caixa').select('data').eq('loja_id', lojaId).is('reaberto_em', null).single();
  const { error: negado } = await caixa.rpc('reabrir_caixa', { p_loja: lojaId, p_motivo: 'Tentativa do Caixa', p_data: fecho.data });
  await entrarNaUI(page, mailCaixa);
  await page.goto('/caixa');
  const linkCaixa = await page.getByRole('link', { name: 'Reabrir Caixa' }).count();
  evidencia(info, 'caixa nao reabre', 'RPC recusada e sem link Reabrir Caixa para o Caixa', JSON.stringify({ rpc: negado ? 'recusada' : 'ACEITE', link: linkCaixa }));
  expect(negado).not.toBeNull();
  expect(linkCaixa).toBe(0);

  await entrarNaUI(page, mailDono);
  await page.goto('/caixa?modo=reabrir');
  await page.locator('input[name=motivo]').fill('Contagem corrigida');
  await page.getByRole('button', { name: 'Confirmar reabertura' }).click();
  await expect.poll(async () => {
    const { data } = await admin.from('fecho_caixa').select('id').eq('loja_id', lojaId).is('reaberto_em', null);
    return data.length;
  }).toBe(0);

  await page.goto('/caixa?modo=fecho');
  await page.locator('input[name=valor]').fill('520');
  await page.getByRole('button', { name: 'Confirmar fecho' }).click();
  await expect(page.getByText('Fechado').first()).toBeVisible();
  const { data: todos } = await admin.from('fecho_caixa').select('diferenca, reaberto_em').eq('loja_id', lojaId);
  const ativos = todos.filter((f) => f.reaberto_em === null);
  evidencia(info, 'reabertura e novo fecho', '2 fechos no historico, 1 ativo com diferenca 0', JSON.stringify({ total: todos.length, ativos: ativos.length, diferenca: ativos[0] ? Number(ativos[0].diferenca) : null }));
  expect(todos).toHaveLength(2);
  expect(ativos).toHaveLength(1);
  expect(Number(ativos[0].diferenca)).toBe(0);
  const resposta = await page.goto('/caixa/historico');
  expect(resposta.status()).toBeLessThan(400);
});
