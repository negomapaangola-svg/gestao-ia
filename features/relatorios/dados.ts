import { createClient } from "@/lib/supabase/server";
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
export type Extra = { caixaFechado: boolean; pagamentosClientesHoje: number; pagamentosClientesMes: number | null; totalAReceber: number };
export type Semana = { semana: number; vendas: number; lucro: number; despesas: number };
export type Dia = { vendas: number; lucro: number; despesas: number };
export type Ponto = { rotulo: string; titulo: string; vendas: number | null; lucro: number | null; despesas: number | null };
export type ModoSerie = "dia" | "semana" | "mes";

type Linha = Record<string, unknown>;

function n(v: unknown): number {
  return v === null || v === undefined ? 0 : Number(v);
}

function nulo(v: unknown): number | null {
  return v === null || v === undefined ? null : Number(v);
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

// Sem p_dias_*: a funcao SQL usa os parametros da loja (definicoes_loja, 0700).
export async function lerAlertas(lojaId: string): Promise<Alerta[]> {
  const linhas = await chamar("alertas_loja", { p_loja: lojaId });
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

// Sessao H (0802): Caixa fechado, Pagamentos de Clientes e Total a receber. So leitura; nunca entra em vendas nem lucro.
export async function lerExtra(lojaId: string): Promise<Extra> {
  const [r] = await chamar("resumo_extra", { p_loja: lojaId });
  return {
    caixaFechado: r?.caixa_fechado === true,
    pagamentosClientesHoje: n(r?.pagamentos_clientes_hoje),
    pagamentosClientesMes: r?.pagamentos_clientes_mes === null || r?.pagamentos_clientes_mes === undefined ? null : n(r.pagamentos_clientes_mes),
    totalAReceber: n(r?.total_a_receber),
  };
}

// Sessao K: semanas do mes (k_0900_relatorio_semanas, aplicada). Sem a funcao devolve null; nunca inventa valores.
export async function lerSemanas(lojaId: string): Promise<Semana[] | null> {
  try {
    const linhas = await chamar("relatorio_semanas", { p_loja: lojaId });
    if (linhas.length === 0) return null;
    return linhas.map((r) => ({ semana: n(r.semana), vendas: n(r.vendas), lucro: n(r.lucro), despesas: n(r.despesas) }));
  } catch {
    return null;
  }
}

// Sessao K: dia de hoje (k_0901_relatorio_dia, aplicada). Sem a funcao devolve null; nunca inventa valores.
export async function lerDia(lojaId: string): Promise<Dia | null> {
  try {
    const [r] = await chamar("relatorio_dia", { p_loja: lojaId });
    if (!r) return null;
    return { vendas: n(r.vendas), lucro: n(r.lucro), despesas: n(r.despesas) };
  } catch {
    return null;
  }
}

// Sessao K: serie dos graficos por periodo (proposta docs/propostas/K-0903_relatorio_serie.sql).
// Sem a funcao devolve null e a pagina usa so o que ja existe (Mes por semanas); nunca inventa valores.
export async function lerSerie(lojaId: string, modo: ModoSerie): Promise<Ponto[] | null> {
  try {
    const linhas = await chamar("relatorio_serie", { p_loja: lojaId, p_modo: modo });
    if (linhas.length === 0) return null;
    return linhas.map((r) => {
      const rotulo = String(r.rotulo);
      const titulo = modo === "mes" ? rotulo : modo === "semana" ? `Dia ${rotulo}` : `Das ${rotulo}`;
      return { rotulo, titulo, vendas: nulo(r.vendas), lucro: nulo(r.lucro), despesas: nulo(r.despesas) };
    });
  } catch {
    return null;
  }
}
