export type Unidade = "pcs" | "kg" | "ltrs";

export type Armazem = { id: string; nome: string };

export type Produto = {
  id: string;
  nome: string;
  unidade: Unidade;
  preco_venda: number;
  validade: string | null;
  stock: Record<string, number>;
};

export type EntradaInput = {
  armazemId: string;
  quantidade: number;
  custo: number;
  precoVenda: number;
  validade: string | null;
  produtoId: string | null;
  nome: string | null;
  unidade: Unidade | null;
};

export type ResultadoEntrada = { ok: true } | { ok: false; erro: string };

// Contrato da base de dados (supabase/migrations/0100_mercadorias.sql)
export type ProdutoDb = {
  id: string;
  loja_id: string;
  nome: string;
  unidade: Unidade;
  preco_custo: number;
  preco_venda: number;
  validade: string | null;
  ativo: boolean;
  criado_em: string;
};

export type StockArmazemDb = {
  produto_id: string;
  armazem_id: string;
  loja_id: string;
  quantidade: number;
};

export type EntradaStockDb = {
  id: string;
  loja_id: string;
  produto_id: string;
  armazem_id: string;
  quantidade: number;
  custo: number;
  preco_venda: number;
  validade: string | null;
  criado_em: string;
  criado_por: string | null;
};

// Vista public.produtos_venda (sem custo; visivel a todos os papeis)
export type ProdutoVendaDb = {
  id: string;
  loja_id: string;
  nome: string;
  unidade: Unidade;
  preco_venda: number;
  validade: string | null;
  ativo: boolean;
  armazem_id: string | null;
  quantidade: number;
};
