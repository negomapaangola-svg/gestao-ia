import type { Unidade } from "../calculo";

export type ProdutoLinha = { produtoId: string; armazemId: string; armazemNome: string; nome: string; unidade: Unidade; precoCent: number; stockMil: number };
export type ClienteOpcao = { id: string; nome: string };
export type Linha = ProdutoLinha & { qtdTexto: string };
export type Modo = "dinheiro" | "tpa" | "transferencia" | "fiado";
export type ModoValor = Exclude<Modo, "fiado">;
export type Passo = "produtos" | "quantidade" | "pagamento" | "confirmar" | "feito";
