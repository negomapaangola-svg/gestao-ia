export function classeLucro(_lucro: number): string {
  return "text-carvao";
}

export type TipoAlerta = "falta" | "validade" | "parado";

export function textoAlerta(tipo: TipoAlerta, valor: number): string {
  if (tipo === "falta") return "Sem stock";
  if (tipo === "validade") {
    if (valor < 0) return `Vencido há ${-valor} ${-valor === 1 ? "dia" : "dias"}`;
    if (valor === 0) return "Expira hoje";
    return `Expira em ${valor} ${valor === 1 ? "dia" : "dias"}`;
  }
  return `Sem vendas há ${valor} ${valor === 1 ? "dia" : "dias"}`;
}

// Cor de alerta so para falta, vencido ou validade a 7 dias ou menos.
export function alertaUrgente(tipo: TipoAlerta, valor: number): boolean {
  return tipo === "falta" || (tipo === "validade" && valor <= 7);
}

// Ordem: falta, depois validade (vencidos primeiro), depois parado.
export function maisUrgentes<T extends { tipo: TipoAlerta; valor: number }>(alertas: T[], n: number): T[] {
  const peso = (a: T) => (a.tipo === "falta" ? -1e6 : a.tipo === "validade" ? a.valor : 1e6 - a.valor);
  return [...alertas].sort((x, y) => peso(x) - peso(y)).slice(0, n);
}
