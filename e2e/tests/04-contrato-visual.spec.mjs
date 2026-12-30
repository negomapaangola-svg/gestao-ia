import fs from 'node:fs';
import path from 'node:path';
import { test, expect } from '@playwright/test';
import { evidencia } from '../ajudas.mjs';

const RAIZ = path.resolve(process.cwd(), '..');
const PASTAS = ['app', 'components', 'features', 'lib'];
const EXTENSOES = ['.ts', '.tsx', '.css'];
const CORES_PERMITIDAS = ['F8FAFC', '0B3F43', '0F766E', 'B4534B', 'E2E8E6'];
// Excecao da Sessao Q (decisao do Dono, 2026-12-24): o modal do criador tem cores proprias, so neste ficheiro.
const CORES_EXTRA_POR_FICHEIRO = { 'features/criador/config.ts': ['F5F0E8', '1E1E1E', '0E9A6B', 'E8E2D6'] };
const FAMILIAS = ['red', 'green', 'blue', 'gray', 'grey', 'slate', 'zinc', 'neutral', 'stone', 'yellow', 'orange', 'amber', 'lime', 'emerald', 'teal', 'cyan', 'sky', 'indigo', 'violet', 'purple', 'fuchsia', 'pink', 'rose'];
const PREFIXOS = ['text-', 'bg-', 'border-', 'ring-', 'fill-', 'stroke-', 'from-', 'to-', 'via-', 'divide-', 'outline-', 'shadow-', 'decoration-', 'accent-', 'caret-', 'placeholder-'];
const CARACTERES_CLASSE = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789_:/[]#-';
const HEX = '0123456789abcdefABCDEF';

function ficheiros(pasta) {
  const dir = path.join(RAIZ, pasta);
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((e) => e.isFile() && EXTENSOES.includes(path.extname(e.name)))
    .map((e) => path.join(e.parentPath ?? e.path, e.name))
    .filter((p) => !p.includes('node_modules') && !p.endsWith('.test.ts'));
}

function todos() {
  return PASTAS.flatMap(ficheiros);
}

function hexEncontrados(texto) {
  const achados = [];
  for (let i = 0; i < texto.length; i++) {
    if (texto[i] !== '#') continue;
    const cand = texto.slice(i + 1, i + 7);
    if (cand.length === 6 && [...cand].every((c) => HEX.includes(c))) achados.push(cand.toUpperCase());
  }
  return achados;
}

function tokens(texto) {
  const lista = [];
  let atual = '';
  for (const c of texto) {
    if (CARACTERES_CLASSE.includes(c)) atual += c;
    else {
      if (atual) lista.push(atual);
      atual = '';
    }
  }
  if (atual) lista.push(atual);
  return lista;
}

function corForaDaPaleta(token) {
  const base = token.includes(':') ? token.split(':').pop() : token;
  const pref = PREFIXOS.find((p) => base.startsWith(p));
  if (!pref) return false;
  const resto = base.slice(pref.length);
  if (resto === 'white' || resto === 'black') return true;
  const familia = resto.split('-')[0];
  return FAMILIAS.includes(familia) && resto.length > familia.length;
}

function emojis(texto) {
  const achados = [];
  for (const c of texto) {
    const cp = c.codePointAt(0);
    if ((cp >= 0x1f300 && cp <= 0x1faff) || (cp >= 0x2600 && cp <= 0x27bf)) achados.push(c);
  }
  return achados;
}

test('so as cores do contrato (hex, sem amarelo) em app, components, features e lib', async ({}, info) => {
  const fora = [];
  for (const f of todos()) {
    const texto = fs.readFileSync(f, 'utf8');
    const rel = path.relative(RAIZ, f).split(path.sep).join('/');
    const permitidas = [...CORES_PERMITIDAS, ...(CORES_EXTRA_POR_FICHEIRO[rel] ?? [])];
    for (const h of hexEncontrados(texto)) {
      if (!permitidas.includes(h)) fora.push(`${rel}: #${h}`);
    }
  }
  evidencia(info, 'contrato visual: hex', 'nenhuma cor hex fora de F8FAFC, 0B3F43, 0F766E, B4534B e E2E8E6 (sem amarelo); excecao so do modal do criador em features/criador/config.ts', fora.length ? fora.join('; ') : 'nenhuma');
  expect(fora).toEqual([]);
});

test('sem cores da paleta por defeito do Tailwind', async ({}, info) => {
  const fora = [];
  for (const f of todos().filter((p) => !p.endsWith('.css'))) {
    const texto = fs.readFileSync(f, 'utf8');
    for (const t of new Set(tokens(texto))) {
      if (corForaDaPaleta(t)) fora.push(`${path.relative(RAIZ, f)}: ${t}`);
    }
  }
  evidencia(info, 'contrato visual: paleta Tailwind', 'sem classes de cor fora dos tokens bege, carvao, verde, vermelho e cinza', fora.length ? fora.join('; ') : 'nenhuma');
  expect(fora).toEqual([]);
});

test('sem emojis na interface', async ({}, info) => {
  const achados = [];
  for (const f of todos()) {
    const texto = fs.readFileSync(f, 'utf8');
    const e = emojis(texto);
    if (e.length) achados.push(`${path.relative(RAIZ, f)}: ${[...new Set(e)].join('')}`);
  }
  evidencia(info, 'contrato visual: emojis', 'nenhum emoji no codigo da interface', achados.length ? achados.join('; ') : 'nenhum');
  expect(achados).toEqual([]);
});
