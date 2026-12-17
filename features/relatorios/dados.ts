import { createClient } from "@/lib/supabase/server";
import { DIAS_PARADO, DIAS_VALIDADE } from "./config";
import type { TipoAlerta } from "./apresentacao";

export type Resumo = { vendasHoje: number; lucroHoje: number | null; caixa: number; vendasSemCusto: number | null };
export type Mes = {
  vendas: number;
  custo: number;
  despesas: number;
  lucro: number;
  vendasSemCusto: number;
  produtosSemCusto: number;
};
export type TopProduto = { produtoId: string; nome: string; unidade: string; quantidade: number; vendas: number; lucro: number };
export type Alerta = { tipo: TipoAlerta; produtoId: string; nome: string; unidade: string; valor: number };
export type SemCusto = { produtoId: string; nome: string; unidade: string };

type Linha = Record<string, unknown>;

function n(v: unknown): number {
  return v === null || v === undefined ? 0 : Number(v);
}

async function chamar(nome: string, args: Record<string, unknown>): Promise<Linha[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc(nome, args);
  if (error) throw new Error(error.message);
  return (data ?? []) as Linha[];
}

// O servidor valida sessao, papel e loja dentro de cada funcao SQL (SECURITY DEFINER).
export async function lerResumo(lojaId: string): Promise<Resumo> {
  const [r] = await chamar("dashboard_resumo", { p_loja: lojaId });
  return {
    vendasHoje: n(r?.vendas_hoje),
    lucroHoje: r?.lucro_hoje === null || r?.lucro_hoje === undefined ? null : n(r.lucro_hoje),
    caixa: n(r?.caixa),
    vendasSemCusto: r?.vendas_sem_custo === null || r?.vendas_sem_custo === undefined ? null : n(r.vendas_sem_custo),
  };
}

export async function lerMes(lojaId: string): Promise<Mes> {
  const [r] = await chamar("relatorio_mes", { p_loja: lojaId });
  return {
    vendas: n(r?.vendas),
    custo: n(r?.custo),
    despesas: n(r?.despesas),
    lucro: n(r?.lucro),
    vendasSemCusto: n(r?.vendas_sem_custo),
    produtosSemCusto: n(r?.produtos_sem_custo),
  };
}

export async function lerTopProdutos(lojaId: string, limite = 5): Promise<TopProduto[]> {
  const linhas = await chamar("top_produtos_lucro", { p_loja: lojaId, p_limite: limite });
  return linhas.map((r) => ({
    produtoId: String(r.produto_id),
    nome: String(r.nome),
    unidade: String(r.unidade),
    quantidade: n(r.quantidade),
    vendas: n(r.vendas),
    lucro: n(r.lucro),
  }));
}

export async function lerAlertas(lojaId: string): Promise<Alerta[]> {
  const linhas = await chamar("alertas_loja", { p_loja: lojaId, p_dias_parado: DIAS_PARADO, p_dias_validade: DIAS_VALIDADE });
  return linhas.map((r) => ({
    tipo: r.tipo as TipoAlerta,
    produtoId: String(r.produto_id),
    nome: String(r.nome),
    unidade: String(r.unidade),
    valor: n(r.valor),
  }));
}

export async function lerSemCusto(lojaId: string): Promise<SemCusto[]> {
  const linhas = await chamar("produtos_sem_custo", { p_loja: lojaId });
  return linhas.map((r) => ({ produtoId: String(r.produto_id), nome: String(r.nome), unidade: String(r.unidade) }));
}
