export function parseKz(texto: string): number | null {
  let t = texto.trim().replace(/\s/g, "");
  if (/^\d{1,3}(\.\d{3})+(,\d{1,2})?$/.test(t)) t = t.replace(/\./g, "");
  t = t.replace(",", ".");
  const m = /^(\d+)(?:\.(\d{0,2}))?$/.exec(t);
  if (!m) return null;
  return Number(m[1]) * 100 + Number((m[2] ?? "").padEnd(2, "0"));
}

export type EstadoPagamento = { valorCent: number; faltaDepoisCent: number; erro: string | null };

export function estadoPagamento(texto: string, faltaCent: number): EstadoPagamento {
  if (texto.trim() === "") return { valorCent: 0, faltaDepoisCent: faltaCent, erro: null };
  const v = parseKz(texto);
  if (v === null || v <= 0) return { valorCent: 0, faltaDepoisCent: faltaCent, erro: "Escreva um valor valido." };
  if (v > faltaCent) return { valorCent: v, faltaDepoisCent: faltaCent, erro: "O valor nao pode ser maior do que o que falta." };
  return { valorCent: v, faltaDepoisCent: faltaCent - v, erro: null };
}
