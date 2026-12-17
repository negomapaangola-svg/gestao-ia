export type Papel = "dono" | "caixa" | "armazem";

export type Modulo = { href: string; titulo: string; icone: "inicio" | "vendas" | "mercadorias" | "clientes" | "caixa" | "mais"; papeis: Papel[] };

export const MODULOS: Modulo[] = [
  { href: "/", titulo: "Início", icone: "inicio", papeis: ["dono", "caixa", "armazem"] },
  { href: "/vendas", titulo: "Vendas", icone: "vendas", papeis: ["dono", "caixa"] },
  { href: "/mercadorias", titulo: "Mercadorias", icone: "mercadorias", papeis: ["dono", "armazem"] },
  { href: "/clientes", titulo: "Clientes", icone: "clientes", papeis: ["dono", "caixa"] },
  { href: "/caixa", titulo: "Caixa", icone: "caixa", papeis: ["dono", "caixa"] },
  { href: "/definicoes", titulo: "Mais", icone: "mais", papeis: ["dono", "caixa", "armazem"] },
];

export function modulosDoPapel(papel: Papel): Modulo[] {
  return MODULOS.filter((m) => m.papeis.includes(papel));
}

export const VE_LUCRO: Papel[] = ["dono"];
export const PODE_APAGAR: Papel[] = ["dono"];
