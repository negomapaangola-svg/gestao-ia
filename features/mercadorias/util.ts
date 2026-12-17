import type { Unidade } from "./tipos";

const FUSO = "Africa/Luanda";

export function lerNumero(texto: string): number | null {
  const t = texto.trim().replace(",", ".");
  if (t === "") return null;
  const n = Number(t);
  return Number.isFinite(n) ? n : null;
}

export function quantidadeValida(unidade: Unidade, q: number | null): boolean {
  if (q === null || q <= 0) return false;
  if (unidade === "pcs") return Number.isInteger(q);
  return Math.abs(q * 1000 - Math.round(q * 1000)) < 1e-6;
}

export function margem(venda: number | null, custo: number | null): number | null {
  if (venda === null || custo === null) return null;
  return Math.round((venda - custo) * 100) / 100;
}

export function hojeLuanda(): string {
  return new Date().toLocaleDateString("en-CA", { timeZone: FUSO });
}

export function diasParaValidade(validade: string | null): number | null {
  if (!validade) return null;
  const dia = 86400000;
  return Math.round((Date.parse(`${validade}T00:00:00Z`) - Date.parse(`${hojeLuanda()}T00:00:00Z`)) / dia);
}

export function formatarQuantidade(q: number, unidade: Unidade): string {
  const texto = String(Number(q.toFixed(3))).replace(".", ",");
  return `${texto} ${unidade}`;
}

export function rotuloArmazem(nome: string, indice: number): string {
  return `Armazém ${indice + 1} ${nome}`;
}
