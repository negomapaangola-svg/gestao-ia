export function classeLucro(lucro: number): string {
  if (lucro > 0) return "text-verde";
  if (lucro < 0) return "text-vermelho";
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

export function alertaUrgente(tipo: TipoAlerta, valor: number): boolean {
  return tipo === "falta" || (tipo === "validade" && valor <= 0);
}
