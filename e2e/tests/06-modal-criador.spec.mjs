import { test, expect } from '@playwright/test';
import { admin, evidencia, entrarSemFecharModal, criarUtilizador } from '../ajudas.mjs';

test.describe.configure({ mode: 'serial' });

const NUMERO = '244957319936';
const TEXTO = 'Olá Fred, sou utilizador do Gestão IA e tenho uma sugestão:';

let mails = {};
let lojaId;

const modalDe = (page) => page.getByRole('dialog', { name: 'Criador do Gestão IA' });

test('preparar loja de teste com tres papeis e uma conta suspensa', async ({}, info) => {
  const t = Date.now();
  const p = info.project.name;
  mails = {
    dono: `e2e-q-dono-${p}-${t}@teste.local`,
    caixa: `e2e-q-caixa-${p}-${t}@teste.local`,
    armazem: `e2e-q-arm-${p}-${t}@teste.local`,
    suspenso: `e2e-q-susp-${p}-${t}@teste.local`,
  };
  const idDono = await criarUtilizador(mails.dono);
  const idCaixa = await criarUtilizador(mails.caixa);
  const idArm = await criarUtilizador(mails.armazem);
  const idSusp = await criarUtilizador(mails.suspenso);
  const { data: loja, error } = await admin.from('lojas').insert({ nome: 'Loja Modal Criador E2E', dono_id: idDono }).select('id').single();
  expect(error).toBeNull();
  lojaId = loja.id;
  const { error: e2 } = await admin.from('membros').insert([
    { loja_id: lojaId, user_id: idCaixa, papel: 'caixa' },
    { loja_id: lojaId, user_id: idArm, papel: 'armazem' },
    { loja_id: lojaId, user_id: idSusp, papel: 'caixa' },
  ]);
  expect(e2).toBeNull();
  const { error: e3 } = await admin.from('funcionarios').update({ estado: 'suspenso' }).eq('user_id', idSusp);
  expect(e3).toBeNull();
  evidencia(info, 'preparacao do modal do criador', 'loja de teste com Dono, Caixa, Armazem e conta suspensa', JSON.stringify({ lojaId }));
});

for (const papel of ['dono', 'caixa', 'armazem']) {
  test(`${papel}: modal aparece depois do login com os dados do criador`, async ({ page }, info) => {
    await entrarSemFecharModal(page, mails[papel]);
    const modal = modalDe(page);
    await expect(modal).toBeVisible();
    await expect(modal).toHaveAttribute('aria-modal', 'true');
    await expect(modal.getByText('Fred Tomás')).toBeVisible();
    await expect(modal.getByText('+244 957 319 936')).toBeVisible();
    await expect(modal.getByText('Parabéns por gerir a sua loja com organização. Tem uma ideia para melhorar o Gestão IA? Escreva diretamente ao criador pelo WhatsApp.')).toBeVisible();
    const link = modal.getByRole('link', { name: 'Falar no WhatsApp' });
    await expect(link).toHaveAttribute('href', `https://wa.me/${NUMERO}?text=${encodeURIComponent(TEXTO)}`);
    await expect(link).toHaveAttribute('target', '_blank');
    await expect(link).toHaveAttribute('rel', /noopener/);
    await expect(link).toHaveAttribute('rel', /noreferrer/);
    await expect(link).toBeFocused();
    await expect(modal.getByRole('button', { name: 'Fechar' })).toBeVisible();
    for (let i = 0; i < 4; i++) {
      await page.keyboard.press('Tab');
      expect(await modal.evaluate((m) => m.contains(document.activeElement))).toBe(true);
    }
    evidencia(info, `modal do ${papel}`, 'aparece depois do login, com nome, numero, mensagem, link correto e foco preso', 'ok');
  });
}

test('nao reaparece ao mudar de ecra nem ao recarregar depois de fechado', async ({ page }, info) => {
  await entrarSemFecharModal(page, mails.dono);
  const modal = modalDe(page);
  await expect(modal).toBeVisible();
  await modal.getByRole('button', { name: 'Fechar' }).click();
  await expect(modal).toBeHidden();
  await page.goto('/vendas');
  await expect(modal).toHaveCount(0);
  await page.goto('/mercadorias');
  await expect(modal).toHaveCount(0);
  await page.reload();
  await expect(modal).toHaveCount(0);
  evidencia(info, 'sem reaparecer', 'nao reaparece ao mudar de ecra nem ao recarregar', 'ok');
});

test('reaparece num novo login', async ({ page }, info) => {
  await entrarSemFecharModal(page, mails.dono);
  const modal = modalDe(page);
  await expect(modal).toBeVisible();
  await modal.getByRole('button', { name: 'Fechar' }).click();
  await expect(modal).toBeHidden();
  await entrarSemFecharModal(page, mails.dono);
  await expect(modal).toBeVisible();
  evidencia(info, 'novo login', 'o modal volta a aparecer', 'ok');
});

test('fecha com a tecla Esc', async ({ page }, info) => {
  await entrarSemFecharModal(page, mails.caixa);
  const modal = modalDe(page);
  await expect(modal).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(modal).toBeHidden();
  evidencia(info, 'fechar com Esc', 'fecha', 'ok');
});

test('fecha com um toque fora da caixa', async ({ page }, info) => {
  await entrarSemFecharModal(page, mails.armazem);
  const modal = modalDe(page);
  await expect(modal).toBeVisible();
  await page.mouse.click(5, 5);
  await expect(modal).toBeHidden();
  evidencia(info, 'fechar fora da caixa', 'fecha', 'ok');
});

test('nao aparece no login', async ({ page }, info) => {
  await page.context().clearCookies();
  await page.goto('/login');
  await expect(modalDe(page)).toHaveCount(0);
  evidencia(info, 'ecra de login', 'sem modal', 'ok');
});

test('nao aparece para conta suspensa', async ({ page }, info) => {
  await entrarSemFecharModal(page, mails.suspenso);
  expect(new URL(page.url()).pathname).toBe('/acesso-suspenso');
  await expect(modalDe(page)).toHaveCount(0);
  evidencia(info, 'conta suspensa', 'vai para acesso suspenso, sem modal', 'ok');
});
