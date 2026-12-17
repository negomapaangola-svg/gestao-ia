// Dinheiro em centimos e quantidades em milesimas (inteiros), sem virgula flutuante.
export type Unidade = "pcs" | "kg" | "ltrs";

export function parseMilesimas(texto: string, unidade: Unidade): number | null {
  const t = texto.trim().replace(",", ".");
  if (t === "" || t === ".") return null;
  if (unidade === "pcs") {
    if (!/^\d+$/.test(t)) return null;
    return Number(t) * 1000;
  }
  const m = /^(\d*)\.?(\d{0,3})$/.exec(t);
  if (!m) return null;
  const inteiro = m[1] === "" ? "0" : m[1];
  const dec = (m[2] ?? "").padEnd(3, "0");
  return Number(inteiro) * 1000 + Number(dec);
}

export function parseCentimos(texto: string): number {
  const t = texto.trim().replace(",", ".");
  const m = /^(\d*)\.?(\d{0,2})$/.exec(t);
  if (!m || t === "" || t === ".") return 0;
  const inteiro = m[1] === "" ? "0" : m[1];
  const dec = (m[2] ?? "").padEnd(2, "0");
  return Number(inteiro) * 100 + Number(dec);
}

export function paraCentimos(valor: number): number {
  return Math.round(valor * 100);
}

export function totalLinhaCent(qMilesimas: number, precoCent: number): number {
  return Math.floor((qMilesimas * precoCent + 500) / 1000);
}

export function qtdParaNumero(qMilesimas: number): number {
  return qMilesimas / 1000;
}

export function formatarQtd(qMilesimas: number, unidade: Unidade): string {
  if (unidade === "pcs") return String(qMilesimas / 1000);
  return (qMilesimas / 1000).toString().replace(".", ",");
}

export function formatarCent(cent: number): string {
  const negativo = cent < 0;
  const abs = Math.abs(cent);
  const inteiro = Math.floor(abs / 100);
  const dec = abs % 100;
  const milhares = String(inteiro).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  const texto = dec === 0 ? milhares : `${milhares},${String(dec).padStart(2, "0")}`;
  return `${negativo ? "-" : ""}${texto} Kz`;
}

export type Pagamento = { dinheiro: number; tpa: number; transferencia: number; fiado: number };

export function resumoPagamento(totalCent: number, p: Pagamento) {
  const pago = p.dinheiro + p.tpa + p.transferencia + p.fiado;
  const falta = Math.max(0, totalCent - pago);
  const troco = Math.max(0, pago - totalCent);
  const bancoExcede = p.tpa + p.transferencia + p.fiado > totalCent;
  const trocoInvalido = troco > p.dinheiro;
  return { pago, falta, troco, valido: totalCent > 0 && falta === 0 && !bancoExcede && !trocoInvalido };
}
