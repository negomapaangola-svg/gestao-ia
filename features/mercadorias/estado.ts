import type { Produto } from "./tipos";

// Campos vindos de estado_mercadorias (1104). Ausentes quando a funcao ainda nao existe na base.
export type ProdutoEstado = Produto & {
  diasValidade?: number | null;
  falta?: boolean;
  validadeProxima?: boolean;
  parado?: boolean | null;
  diasParado?: number | null;
  margemPct?: number | null;
};

export type LinhaEstado = {
  produto_id: string;
  nome: string;
  unidade: Produto["unidade"];
  preco_venda: number | string;
  validade: string | null;
  dias_validade: number | null;
  stock_total: number | string;
  stock_por_armazem: Record<string, number | string> | null;
  falta: boolean;
  validade_proxima: boolean;
  parado: boolean | null;
  dias_parado: number | null;
  margem_pct: number | string | null;
};
