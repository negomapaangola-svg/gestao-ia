export type Papel = "dono" | "caixa" | "armazem";

export type IconeNav = "inicio" | "vendas" | "mercadorias" | "alertas" | "mais" | "caixa" | "relatorios" | "clientes" | "funcionarios" | "definicoes" | "perfil" | "entrada";

export type ItemNav = { href: string; titulo: string; icone: IconeNav };
export type GrupoMais = { titulo: string; itens: ItemNav[] };
export type Navegacao = { barra: ItemNav[]; mais: GrupoMais[]; canto: ItemNav | null; entrada: string };

// Fonte unica das rotas por papel. O menu e os guardas das paginas usam esta tabela.
// "/mais" nao e uma pagina: o item abre o BottomSheet na barra do telemovel.
export const PAPEIS_ROTA = {
  "/": ["dono", "caixa", "armazem"],
  "/mais": ["dono", "caixa", "armazem"],
  "/vendas": ["dono", "caixa"],
  "/mercadorias": ["dono", "armazem"],
  "/alertas": ["armazem"],
  "/caixa": ["dono", "caixa"],
  "/clientes": ["dono", "caixa"],
  "/relatorios": ["dono"],
  "/entrada": ["dono", "caixa", "armazem"],
  "/definicoes": ["dono"],
  "/definicoes/utilizadores": ["dono"],
} as const satisfies Record<string, readonly Papel[]>;

// "O meu perfil" ainda nao existe em producao: o icone fica escondido ate existir (dependencia registada em docs/progresso/P-menu-por-papel.md).
export const PERFIL_DISPONIVEL = false;

const INICIO: ItemNav = { href: "/", titulo: "Início", icone: "inicio" };
const VENDAS: ItemNav = { href: "/vendas", titulo: "Vendas", icone: "vendas" };
const MERCADORIAS: ItemNav = { href: "/mercadorias", titulo: "Mercadorias", icone: "mercadorias" };
const ALERTAS: ItemNav = { href: "/alertas", titulo: "Alertas", icone: "alertas" };
const MAIS: ItemNav = { href: "/mais", titulo: "Mais", icone: "mais" };
const CAIXA: ItemNav = { href: "/caixa", titulo: "Caixa", icone: "caixa" };
const RELATORIOS: ItemNav = { href: "/relatorios", titulo: "Relatórios", icone: "relatorios" };
const CLIENTES: ItemNav = { href: "/clientes", titulo: "Clientes", icone: "clientes" };
const FUNCIONARIOS: ItemNav = { href: "/definicoes/utilizadores", titulo: "Funcionários", icone: "funcionarios" };
const ENTRADA: ItemNav = { href: "/entrada", titulo: "Entrada", icone: "entrada" };
const DEFINICOES: ItemNav = { href: "/definicoes", titulo: "Definições", icone: "definicoes" };
const PERFIL: ItemNav = { href: "/perfil", titulo: "O meu perfil", icone: "perfil" };

export function navegacaoDoPapel(papel: Papel): Navegacao {
  if (papel === "dono") {
    return {
      barra: [INICIO, VENDAS, MERCADORIAS, MAIS],
      mais: [
        { titulo: "Operação", itens: [CAIXA, RELATORIOS] },
        { titulo: "Pessoas", itens: [CLIENTES, FUNCIONARIOS] },
      ],
      canto: DEFINICOES,
      entrada: "/",
    };
  }
  if (papel === "caixa") {
    return {
      barra: [INICIO, VENDAS, MAIS],
      mais: [
        { titulo: "Operação", itens: [CAIXA, ENTRADA] },
        { titulo: "Pessoas", itens: [CLIENTES] },
      ],
      canto: PERFIL_DISPONIVEL ? PERFIL : null,
      entrada: "/",
    };
  }
  return {
    barra: [MERCADORIAS, ALERTAS, MAIS],
    mais: [{ titulo: "Operação", itens: [ENTRADA] }],
    canto: PERFIL_DISPONIVEL ? PERFIL : null,
    entrada: "/mercadorias",
  };
}

export function todosOsItens(nav: Navegacao): ItemNav[] {
  return [...nav.barra, ...nav.mais.flatMap((g) => g.itens), ...(nav.canto ? [nav.canto] : [])];
}

// Ordem dos quadrados do BottomSheet do Mais (so os modulos que o papel pode abrir).
const ORDEM_FOLHA = ["/caixa", "/clientes", "/relatorios", "/definicoes/utilizadores", "/entrada"];

export function itensFolhaMais(nav: Navegacao): ItemNav[] {
  const itens = nav.mais.flatMap((g) => g.itens);
  return ORDEM_FOLHA.map((h) => itens.find((i) => i.href === h)).filter((i): i is ItemNav => Boolean(i));
}

export const VE_LUCRO: Papel[] = ["dono"];
export const PODE_APAGAR: Papel[] = ["dono"];
