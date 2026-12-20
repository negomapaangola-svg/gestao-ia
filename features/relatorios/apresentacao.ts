export function classeLucro(_lucro: number): string {
  return "text-carvao";
}

// Cartao de lucro: verde acima de zero, vermelho abaixo, amarelo em zero. O texto fica sempre na cor do texto.
export function fundoLucro(lucro: number): string {
  if (lucro > 0) return "!border-[#0F766E] !bg-[#0F766E]/10";
  if (lucro < 0) return "!border-[#B4534B] !bg-[#B4534B]/10";
  return "!border-[#CA8A04] !bg-[#CA8A04]/15";
}

export function rotuloLucro(lucro: number): string {
  if (lucro > 0) return "Lucro";
  if (lucro < 0) return "Prejuízo";
  return "Sem lucro";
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

// Destino de cada alerta: falta leva a Entrada de mercadoria (produto ja escolhido);
// validade e parado levam a Gerir Mercadorias no produto (corrigir validade, preco ou transferir stock).
export function destinoAlerta(tipo: TipoAlerta, produtoId: string): string {
  const id = encodeURIComponent(produtoId);
  return tipo === "falta" ? `/mercadorias/entrada?produto=${id}` : `/mercadorias/gerir?produto=${id}`;
}
