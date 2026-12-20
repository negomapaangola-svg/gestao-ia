import { formatarQtd, parseMilesimas, totalLinhaCent } from "../calculo";
import type { Linha, Modo, ProdutoLinha } from "./tipos";

export type ItemEspera = { produto_id: string; armazem_id: string; quantidade: number };

export const ORDEM: Modo[] = ["dinheiro", "tpa", "transferencia", "fiado"];

export function chave(l: { produtoId: string; armazemId: string }): string {
  return `${l.produtoId}:${l.armazemId}`;
}
export function qtdMil(l: Linha): number {
  return parseMilesimas(l.qtdTexto, l.unidade) ?? 0;
}
export function totalDe(linhas: Linha[]): number {
  return linhas.reduce((s, l) => s + totalLinhaCent(qtdMil(l), l.precoCent), 0);
}
export function itensDe(linhas: Linha[]): ItemEspera[] {
  return linhas.map((l) => ({ produto_id: l.produtoId, armazem_id: l.armazemId, quantidade: qtdMil(l) / 1000 }));
}
export function linhasDe(itens: ItemEspera[], produtos: ProdutoLinha[]): Linha[] {
  return itens.flatMap((i) => {
    const p = produtos.find((x) => x.produtoId === i.produto_id && x.armazemId === i.armazem_id);
    return p ? [{ ...p, qtdTexto: formatarQtd(Math.round(i.quantidade * 1000), p.unidade) }] : [];
  });
}
export function centTexto(c: number): string {
  const inteiro = Math.floor(c / 100);
  const dec = c % 100;
  return dec === 0 ? String(inteiro) : `${inteiro},${String(dec).padStart(2, "0")}`;
}
