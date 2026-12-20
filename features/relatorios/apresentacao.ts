export function classeLucro(_lucro: number): string {
  return "text-carvao";
}

export type EstadoLucro = "positivo" | "prejuizo" | "zero";

export function estadoLucro(lucro: number): EstadoLucro {
  if (lucro > 0) return "positivo";
  if (lucro < 0) return "prejuizo";
  return "zero";
}

// Opcao B (Sessao K): o cartao de lucro e branco com borda neutra. So a barra lateral de 4 px leva cor:
// teal acima de zero, alerta abaixo de zero, cinzento neutro em zero. Os numeros ficam sempre na cor do texto.
export function barraLucro(lucro: number): string {
  const e = estadoLucro(lucro);
  if (e === "positivo") return "bg-verde";
  if (e === "prejuizo") return "bg-vermelho";
  return "bg-carvao opacity-40";
}

// Mantida por compatibilidade: o cartao deixou de ter fundo colorido.
export function fundoLucro(_lucro: number): string {
  return "";
}

export function rotuloLucro(lucro: number): string {
  if (lucro > 0) return "Lucro";
  if (lucro < 0) return "Prejuízo";
  return "Sem lucro";
}

export type IconeLucro = "cima" | "baixo" | "traco";

export function iconeLucro(lucro: number): IconeLucro {
  if (lucro > 0) return "cima";
  if (lucro < 0) return "baixo";
  return "traco";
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
