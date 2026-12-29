import fs from 'node:fs';
import { createClient } from '@supabase/supabase-js';

export const URL_SB = process.env.NEXT_PUBLIC_SUPABASE_URL;
export const ANON = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
export const SERVICO = process.env.SUPABASE_SECRET_KEY;
export const SENHA = 'Senha-Teste-12345';
export const admin = createClient(URL_SB, SERVICO, { auth: { persistSession: false } });

export function evidencia(info, passo, esperado, observado) {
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

export async function clienteComo(mail) {
  const c = createClient(URL_SB, ANON, { auth: { persistSession: false } });
  const { error } = await c.auth.signInWithPassword({ email: mail, password: SENHA });
  if (error) throw error;
  return c;
}

export async function criarUtilizador(mail) {
  const { data, error } = await admin.auth.admin.createUser({ email: mail, password: SENHA, email_confirm: true });
  if (error) throw error;
  return data.user.id;
}

// Entra e deixa o modal do criador (Sessao Q) como esta.
export async function entrarSemFecharModal(page, mail) {
  await page.context().clearCookies();
  await page.goto('/login');
  await page.locator('input[name=email]').fill(mail);
  await page.locator('input[name=password]').fill(SENHA);
  await page.getByRole('button', { name: 'Entrar' }).click();
  await page.waitForURL((u) => u.pathname !== '/login');
}

// Entra e fecha o modal do criador, para os restantes testes nao serem bloqueados pelo overlay.
export async function entrarNaUI(page, mail) {
  await entrarSemFecharModal(page, mail);
  const modal = page.getByRole('dialog', { name: 'Criador do Gestão IA' });
  try {
    await modal.waitFor({ state: 'visible', timeout: 3000 });
    await modal.getByRole('button', { name: 'Fechar' }).click();
    await modal.waitFor({ state: 'hidden' });
  } catch {
    // sem modal (por exemplo conta suspensa): segue
  }
}
